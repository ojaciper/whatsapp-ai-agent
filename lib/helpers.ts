/**
 * Parse Meta's nested WhatsApp webhook payload to extract sender and message
 */
export function parseMetaWebhookPayload(body: any) {
  try {
    const entry = body.entry?.[0]
    const changes = entry?.changes?.[0]
    const messageData = changes?.value

    const phoneNumber = messageData?.messages?.[0]?.from
    const messageText = messageData?.messages?.[0]?.text?.body

    return {
      phoneNumber,
      messageText,
    }
  } catch (error) {
    console.error('Error parsing Meta webhook payload:', error)
    return { phoneNumber: null, messageText: null }
  }
}

/**
 * Format timestamp for display
 */
export function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

/**
 * Format date for display
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Extract time from timestamp
 */
export function getTimeOnly(timestamp: string): string {
  const date = new Date(timestamp)
  return formatTimestamp(date)
}
