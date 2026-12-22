'use client';

import { useState } from 'react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';

interface Props {
  orderId: string;
  onSuccess: () => Promise<void> | void;
  onError?: () => void;
}

export function StripeCheckoutBox({ orderId, onSuccess, onError }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState('');

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);
    setMessage('');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
      confirmParams: {
        return_url: `${window.location.origin}/success?orderId=${orderId}`,
      },
    });

    if (error) {
      setMessage(error.message || 'Payment failed');
      setPaying(false);
      // Card declines stay on this form so the customer can retry with
      // another card; other errors go to the /fail callback page.
      if (error.type !== 'card_error' && error.type !== 'validation_error') {
        onError?.();
      }
      return;
    }

    if (paymentIntent?.status === 'succeeded') {
      await onSuccess();
    } else {
      setMessage('Payment processing. Check your orders page shortly.');
    }

    setPaying(false);
  };

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <PaymentElement />
      {message && (
        <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
          {message}
        </div>
      )}
      <button
        type="submit"
        disabled={!stripe || paying}
        className="w-full rounded-full bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
      >
        {paying ? 'Confirming Card...' : 'Pay with Stripe'}
      </button>
    </form>
  );
}