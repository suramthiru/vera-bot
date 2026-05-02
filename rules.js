export function decideBestAction(category, merchant, trigger, customer) {
  const actions = [];

  const rating = merchant?.performance?.rating || 4.2;
  const hasOffer = (merchant?.offers || []).length > 0;

  // 🔥 ACTION 1: Create Offer
  if (trigger.type === "spike" && !hasOffer) {
    actions.push({
      type: "CREATE_OFFER",
      score: 9 + (trigger.search_count || 0) / 100
    });
  }

  // 🔥 ACTION 2: Boost Existing Offer
  if (trigger.type === "spike" && hasOffer) {
    actions.push({
      type: "BOOST_OFFER",
      score: 8
    });
  }

  // 🔥 ACTION 3: Recovery
  if (trigger.type === "dip") {
    actions.push({
      type: "RECOVERY",
      score: 9
    });
  }

  // 🔥 ACTION 4: Festival push
  if (trigger.type === "festival") {
    actions.push({
      type: "FESTIVE",
      score: 8
    });
  }

  // 🔥 ACTION 5: Improve listing
  if (rating < 4) {
    actions.push({
      type: "IMPROVE_LISTING",
      score: 7
    });
  }

  // 🔥 ACTION 6: Reactivation
  if (customer?.inactive_days > 20) {
    actions.push({
      type: "REACTIVATE",
      score: 8
    });
  }

  // fallback
  if (actions.length === 0) {
    actions.push({
      type: "GENERIC",
      score: 5
    });
  }

  // ✅ pick best
  return actions.sort((a, b) => b.score - a.score)[0].type;
}