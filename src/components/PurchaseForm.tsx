'use client'

import { useState } from 'react'

interface Listing {
  id: number
  title: string
  price_per_day: number
  remaining_days: number
}

interface PurchaseFormProps {
  listing: Listing
}

export default function PurchaseForm({ listing }: PurchaseFormProps) {
  const [days, setDays] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [message, setMessage] = useState('')

  const totalAmount = days * listing.price_per_day

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)
    setMessage('')

    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId: listing.id,
          daysPurchased: days,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage(`Purchase successful! Access credentials: ${data.accessCredentials}`)
      } else {
        setMessage(data.error || 'Purchase failed')
      }
    } catch (error) {
      setMessage('Network error. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <form onSubmit={handlePurchase} className="space-y-4">
      <div>
        <label htmlFor="days" className="block text-sm font-medium text-gray-700 mb-1">
          Number of days to purchase
        </label>
        <input
          type="number"
          id="days"
          min="1"
          max={listing.remaining_days}
          value={days}
          onChange={(e) => setDays(parseInt(e.target.value) || 1)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Total amount:</span>
          <span className="text-2xl font-bold text-green-600">${totalAmount.toFixed(2)}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={isProcessing}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isProcessing ? 'Processing...' : 'Purchase Access'}
      </button>

      {message && (
        <div className={`p-4 rounded-lg ${message.includes('successful') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {message}
        </div>
      )}
    </form>
  )
}