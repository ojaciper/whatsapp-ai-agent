import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/server'
import { parseMetaWebhookPayload } from '@/lib/helpers'
import { sendWhatsAppMessage } from '@/lib/whatsapp'
import { readFileSync } from 'fs'
import { join } from 'path'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

/**
 * GET handler: Verify Meta's webhook challenge
 */
export async function GET(request: NextRequest) {
  console.log('📍 GET /api/webhook - Webhook verification received')

  try {
    const searchParams = request.nextUrl.searchParams
    const hubMode = searchParams.get('hub.mode')
    const hubToken = searchParams.get('hub.verify_token')
    const hubChallenge = searchParams.get('hub.challenge')

    if (hubMode !== 'subscribe') {
      console.error('Invalid hub.mode:', hubMode)
      return NextResponse.json({ error: 'Invalid hub.mode' }, { status: 400 })
    }

    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN

    if (hubToken !== verifyToken) {
      console.error('Invalid verify token')
      return NextResponse.json({ error: 'Invalid verify token' }, { status: 403 })
    }

    console.log('✅ Webhook verified successfully')
    return NextResponse.json(hubChallenge, { status: 200 })
  } catch (error) {
    console.error('❌ GET webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * POST handler: Receive incoming WhatsApp messages
 */
export async function POST(request: NextRequest) {
  console.log('📍 POST /api/webhook - Message received')

  try {
    const body = await request.json()
    const { phoneNumber, messageText } = parseMetaWebhookPayload(body)

    if (!phoneNumber || !messageText) {
      console.error('Failed to parse phone number or message text from payload')
      return NextResponse.json({ success: true }, { status: 200 })
    }

    console.log(`💬 Message from ${phoneNumber}: ${messageText}`)

    // Load agent prompt
    const promptPath = join(process.cwd(), 'AGENT_PROMPT.md')
    const systemPrompt = readFileSync(promptPath, 'utf-8')

    // Get or create conversation
    let conversation = await supabaseAdmin
      .from('conversations')
      .select('id')
      .eq('phone_number', phoneNumber)
      .single()

    if (!conversation.data) {
      console.log(`Creating new conversation for ${phoneNumber}`)
      const createResult = await supabaseAdmin
        .from('conversations')
        .insert({
          phone_number: phoneNumber,
        })
        .select('id')
        .single()

      if (createResult.error) {
        console.error('❌ Error creating conversation:', createResult.error)
      }

      conversation = createResult
    }

    const conversationId = conversation.data?.id

    // Store user message in Supabase
    const userMessageResult = await supabaseAdmin
      .from('messages')
      .insert({
        conversation_id: conversationId,
        role: 'user',
        content: messageText,
      })

    if (userMessageResult.error) {
      console.error('❌ Error storing user message:', userMessageResult.error)
    } else {
      console.log('✅ User message stored in Supabase')
    }

    // Call OpenAI GPT-4
    console.log('🤖 Calling OpenAI GPT-4...')
    const aiResponse = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: messageText,
        },
      ],
      max_tokens: 500,
    })

    const responseText =
      aiResponse.choices[0]?.message?.content || 'Unable to generate response'
    console.log(`🤖 AI response: ${responseText}`)

    // Store AI response in Supabase
    const aiMessageResult = await supabaseAdmin
      .from('messages')
      .insert({
        conversation_id: conversationId,
        role: 'assistant',
        content: responseText,
      })

    if (aiMessageResult.error) {
      console.error('❌ Error storing AI message:', aiMessageResult.error)
    } else {
      console.log('✅ AI message stored in Supabase')
    }

    // Update conversation timestamp
    const updateResult = await supabaseAdmin
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId)

    if (updateResult.error) {
      console.error('❌ Error updating conversation:', updateResult.error)
    }

    // Send response back to WhatsApp user
    console.log(`📤 Sending WhatsApp response to ${phoneNumber}`)
    const sendSuccess = await sendWhatsAppMessage(phoneNumber, responseText)

    if (!sendSuccess) {
      console.error('❌ Failed to send WhatsApp message')
    } else {
      console.log('✅ WhatsApp message sent successfully')
    }

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('❌ POST webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
