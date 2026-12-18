import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { DevCenterPointLogo } from '../../Components/DevCenterPointLogo';

interface Props {
  email?: string | null;
  success: boolean;
}

export default function UnsubscribeSuccess({ email, success }: Props) {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] flex items-center justify-center p-6">
      <Head title="Newsletter Unsubscribe | DevCenterPoint">
        <meta name="description" content="Manage your DevCenterPoint newsletter subscription." />
        <meta name="robots" content="noindex, follow" />
      </Head>

      <div className="max-w-md w-full glass-panel rounded-2xl p-8 text-center space-y-6 relative overflow-hidden">
        <div className="amber-rule absolute top-0 inset-x-0" aria-hidden="true" />
        <div className="flex justify-center">
          <DevCenterPointLogo variant="horizontal" size="sm" showTagline={false} />
        </div>

        {success ? (
          <>
            <div className="w-14 h-14 bg-[#59BFD1]/15 border border-[#59BFD1]/30 text-[#0D6E80] dark:text-[#59BFD1] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight">Unsubscribed</h1>
              <p className="text-[#475569] dark:text-[#B8C2CC] text-sm leading-relaxed">
                {email ? (
                  <>
                    <strong className="text-[#19232D] dark:text-[#E9E3D8]">{email}</strong> has been removed from our update list.
                  </>
                ) : (
                  'You have been removed from our email updates.'
                )}
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="w-14 h-14 bg-[#D99B54]/15 border border-[#D99B54]/30 text-[#B87B32] dark:text-[#D99B54] rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight">Link Expired or Invalid</h1>
              <p className="text-[#475569] dark:text-[#B8C2CC] text-sm leading-relaxed">
                We could not find an active subscription for this link. You may already be unsubscribed.
              </p>
            </div>
          </>
        )}

        <Link
          href="/"
          className="editorial-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
