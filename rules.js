export function decideBestAction(category, merchant, trigger, customer) {
  const actions = [];

  const rating = merchant?.performance?.rating || 4.2;
  const hasOffer = (merchant?.offers || []).length > 0;
  const demand = trigger?.search_count || 0;
  const drop = trigger?.drop_percent || 0;
  const inactive = customer?.inactive_days || 0;

  if (trigger.type === "spike" && !hasOffer) {
    actions.push({
      type: "CREATE_OFFER",
      score: 8 + demand / 100
    });
  }

  if (trigger.type === "spike" && hasOffer) {
    actions.push({
      type: "BOOST_OFFER",
      score: 7 + demand / 150
    });
  }

  if (trigger.type === "dip") {
    actions.push({
      type: "RECOVERY",
      score: 8 + drop / 10
    });
  }

  if (trigger.type === "festival") {
    actions.push({
      type: "FESTIVE",
      score: 7
    });
  }

  if (inactive > 20) {
    actions.push({
      type: "REACTIVATE",
      score: 7 + inactive / 10
    });
  }

  if (rating < 4) {
    actions.push({
      type: "IMPROVE_LISTING",
      score: 6 + (4 - rating)
    });
  }

  if (actions.length === 0) {
    actions.push({
      type: "GENERIC",
      score: 5
    });
  }

  return actions.sort((a, b) => b.score - a.score)[0].type;
}