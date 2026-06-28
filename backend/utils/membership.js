export const updateMembershipTier = async (user) => {
  if (!user) return;
  const points = user.loyaltyPoints || 0;
  let tier = 'Silver';
  if (points >= 1000) {
    tier = 'Platinum';
  } else if (points >= 500) {
    tier = 'Gold';
  }
  if (user.membershipTier !== tier) {
    user.membershipTier = tier;
    await user.save();
  }
  return user.membershipTier;
};
export default updateMembershipTier;