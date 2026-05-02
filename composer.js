import { decideBestAction } from "./rules.js";
import { getSmartPrice, today } from "./utils.js";

export function compose(category, merchant, trigger, customer) {
  const action = decideBestAction(category, merchant, trigger, customer);

  const name = merchant?.identity?.name || "your store";
  const city = merchant?.identity?.city || "your area";
  const rating = merchant?.performance?.rating || 4.2;

  const price = getSmartPrice(category, merchant);

  const demand = trigger?.search_count || 120;
  const drop = trigger?.drop_percent || 25;
  const inactive = customer?.inactive_days || 30;

  let message = "";
  let cta = "";
  let rationale = "";

  // 🔥 CATEGORY TONE
  const toneMap = {
    dentist: "Patients prefer trusted clinics.",
    salon: "Customers love visible results.",
    restaurant: "Hungry customers decide fast.",
    gym: "Motivation peaks drive action.",
    pharmacy: "Quick access matters most."
  };

  const tone = toneMap[category] || "";

  // 🔥 TIME URGENCY
  const timeTag = trigger.type === "spike" ? "right now" : "today";

  // =========================

  if (action === "CREATE_OFFER") {
    message = `${demand}+ people searched "${trigger.keyword}" near ${city} today. ${tone} Competitors are already running offers. You currently have none. Launch a ₹${price} deal ${timeTag} to capture this demand?`;

    cta = `Launch ₹${price} offer now`;
    rationale = "High demand + no offer + competitor pressure";
  }

  else if (action === "BOOST_OFFER") {
    message = `${demand}+ searches for "${trigger.keyword}" near ${city} today. Your offer exists but visibility is low. Boost it ${timeTag} to capture more customers?`;

    cta = "Boost my offer";
    rationale = "Demand spike + existing offer";
  }

  else if (action === "RECOVERY") {
    message = `Your orders dropped ${drop}% this week at ${name}. A ₹${price} limited-time deal can quickly recover conversions. Start ${timeTag}?`;

    cta = "Recover sales now";
    rationale = "Sales drop recovery";
  }

  else if (action === "FESTIVE") {
    message = `${trigger.festival_name} is approaching. Nearby businesses are already promoting deals. Create a festive campaign for ${name} ${timeTag}?`;

    cta = "Create festive campaign";
    rationale = "Seasonal opportunity";
  }

  else if (action === "REACTIVATE") {
    message = `Customers inactive for ${inactive}+ days can return with a ₹${price} comeback offer. Send it ${timeTag}?`;

    cta = "Send comeback offer";
    rationale = "Customer reactivation";
  }

  else if (action === "IMPROVE_LISTING") {
    message = `Your rating is ${rating}. Listings with better reviews and photos get more clicks. Improve your listing ${timeTag}?`;

    cta = "Improve my listing";
    rationale = "Low rating impact";
  }

  else {
    message = `Want to boost performance at ${name}? I can run a smart campaign ${timeTag}.`;
    cta = "Start campaign";
    rationale = "Fallback";
  }

  // 🔥 CUSTOMER PERSONALIZATION
  if (customer?.type === "loyal") {
    message += " This helps retain your loyal customers.";
  }

  if (customer?.type === "new") {
    message += " This attracts new users.";
  }

  return {
    message,
    cta,
    send_as: "vera_assistant",
    suppression_key: `${merchant.id}_${action}_${today()}`,
    rationale
  };
}