import axios from 'axios'

const WHATSAPP_API_URL = 'https://graph.instagram.com/v18.0'

/**
 * Send a message via WhatsApp Cloud API
 */
export async function sendWhatsAppMessage(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID

    if (!accessToken || !phoneNumberId) {
      console.error('Missing WhatsApp credentials in environment variables')
      return false
    }

    const response = await axios.post(
      `${WHATSAPP_API_URL}/${phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: phoneNumber,
        type: 'text',
        text: {
          body: message,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    )

    console.log('WhatsApp message sent successfully:', response.data)
    return true
  } catch (error) {
    console.error('Error sending WhatsApp message:', error)
    return false
  }
}
