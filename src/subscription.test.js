import { isSubscribed, syncSubscription, restoreSubscription, confirmCheckout, paymentLink } from './subscription';

const user = { uid: 'u1', email: 'a@x.com', getIdToken: async () => 'token' };
const answer = (body, ok = true) => { global.fetch = jest.fn(async () => ({ ok, json: async () => body })); };
const verifiedNo = { active: false, verification: 'verified' };

beforeEach(() => window.localStorage.clear());

test('a real subscriber is unlocked on any device', async () => {
  answer({ active: true, verification: 'verified' });
  await syncSubscription(user);
  expect(isSubscribed()).toBe(true);
});

test('Restore no longer unlocks someone Stripe says never paid', async () => {
  answer(verifiedNo);
  expect(await restoreSubscription(user)).toBe('not_found');
  expect(isSubscribed()).toBe(false);
});

test('visiting /success without paying does not unlock once verification is on', async () => {
  answer(verifiedNo);
  expect(await confirmCheckout(user, 2, 0)).toBe('pending');
  expect(isSubscribed()).toBe(false);
});

test('existing unlocked browsers keep access for the grace period, then lose it', async () => {
  window.localStorage.setItem('hopeverse_subscribed', 'yes');
  answer(verifiedNo);
  await syncSubscription(user);
  expect(isSubscribed()).toBe(true);
  window.localStorage.setItem('hopeverse_legacy_grace_until', String(Date.now() - 1));
  await syncSubscription(user);
  expect(isSubscribed()).toBe(false);
});

test('a grace-period browser that turns out to have paid is confirmed for good', async () => {
  window.localStorage.setItem('hopeverse_subscribed', 'yes');
  window.localStorage.setItem('hopeverse_legacy_grace_until', String(Date.now() - 1));
  answer({ active: true, verification: 'verified' });
  await syncSubscription(user);
  expect(isSubscribed()).toBe(true);
  expect(window.localStorage.getItem('hopeverse_legacy_grace_until')).toBeNull();
});

test('a confirmed subscriber who cancels loses access right away', async () => {
  answer({ active: true, verification: 'verified' });
  await syncSubscription(user);
  answer(verifiedNo);
  await syncSubscription(user);
  expect(isSubscribed()).toBe(false);
});

test.each([
  ['Stripe not connected', { active: false, verification: 'not_configured' }, true],
  ['Stripe down', { active: false, verification: 'temporary' }, true],
  ['server error', {}, false],
])('nobody loses access when the check fails: %s', async (_name, body, ok) => {
  window.localStorage.setItem('hopeverse_subscribed', 'yes');
  answer(body, ok);
  await syncSubscription(user);
  expect(isSubscribed()).toBe(true);
  expect(window.localStorage.getItem('hopeverse_legacy_grace_until')).toBeNull();
});

test('network failure leaves access alone', async () => {
  window.localStorage.setItem('hopeverse_subscribed', 'yes');
  global.fetch = jest.fn(async () => { throw new Error('offline'); });
  await syncSubscription(user);
  expect(isSubscribed()).toBe(true);
});

test('Restore tells the user to retry during an outage and unlocks nothing', async () => {
  answer({ active: false, verification: 'temporary' });
  expect(await restoreSubscription(user)).toBe('try_again');
  expect(isSubscribed()).toBe(false);
});

test('until Stripe is connected, Restore and checkout behave as before', async () => {
  answer({ active: false, verification: 'not_configured' });
  expect(await restoreSubscription(user)).toBe('restored');
  window.localStorage.clear();
  expect(await confirmCheckout(user, 1, 0)).toBe('active');
});

test('payment links carry the account so the webhook can link the payer', () => {
  const url = new URL(paymentLink('monthly', { uid: 'abc', email: 'a+b@x.com' }));
  expect(url.searchParams.get('client_reference_id')).toBe('abc');
  expect(url.searchParams.get('prefilled_email')).toBe('a+b@x.com');
  expect(paymentLink('annual', null)).not.toContain('?');
});
