import React from 'react';
import FxCTABand from '@/theme/components/dsm/FxCTABand';

export const SUPPORT_EMAIL = 'support@fluxline.pro';

/**
 * The one contact path. Email plus the contact page; no chat, phone number or
 * ticket form exists, and no response time or outcome is promised.
 */
export default function StillNeedHelp() {
  return (
    <FxCTABand
      title='Still Need Help?'
      body={`Email us at ${SUPPORT_EMAIL} and tell us what you were trying to do and what happened. You can also use our contact page.`}
      primaryLabel={`Email ${SUPPORT_EMAIL}`}
      primaryHref={`mailto:${SUPPORT_EMAIL}`}
      secondaryLabel='Go to the Contact Page →'
      secondaryHref='/contact'
    />
  );
}
