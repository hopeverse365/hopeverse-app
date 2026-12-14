import React from 'react';
import { isNative, openExternal } from '../native';

// Apple requires a subscription screen to link its Terms of Use (EULA) and Privacy Policy.
const EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const PRIVACY = 'https://backend-six-umber-a9178a93vs.vercel.app/privacy.html';

function SubscriptionTerms() {
  const open = (url) => (e) => { e.preventDefault(); openExternal(url); };
  return (
    <p style={{ marginTop: '12px', fontSize: '11px', color: '#777', lineHeight: '1.6' }}>
      {isNative
        ? 'Payment is charged to your Apple ID after the 7-day free trial. The subscription renews automatically unless canceled at least 24 hours before the end of the current period. Manage or cancel anytime in Settings > Apple ID > Subscriptions. '
        : 'The subscription renews automatically until you cancel. '}
      {isNative && <><a href={EULA} onClick={open(EULA)}>Terms of Use</a>{' · '}</>}
      <a href={PRIVACY} onClick={open(PRIVACY)}>Privacy Policy</a>
    </p>
  );
}

export default SubscriptionTerms;
