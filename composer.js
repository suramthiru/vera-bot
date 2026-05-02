import { decideBestAction } from "./rules.js";
import { getSmartPrice, urgencyText, today } from "./utils.js";

export function compose(category, merchant, trigger, customer) {
  const action = decideBestAction(category, merchant, trigger, customer);

  const name = merchant?.identity?.name || "your store";
  const city = merchant?.identity?.city || "your area";
  const rating = merchant?.performance?.rating || 4.2;

  const price = getSmartPrice(category, merchant);
  const urgency = urgencyText(trigger);

  let message = "";
  let cta = "";
  let rationale = "";

  // 🎯 CATEGORY STYLE
  const styles = {
    dentist: "Patients trust verified clinics.",
    salon: "Customers prefer visible transformations.",
    restaurant: "Hungry customers decide fast.",
    gym: "People act on motivation spikes.",
    pharmacy: "Quick availability matters most."
  };

  const styleLine = styles[category] || "";

  // =========================

  if (action === "CREATE_OFFER") {
    const searches = trigger.search_count || 150;

    message = `${searches}+ people searched "${trigger.keyword}" near ${city} today. ${styleLine} You don’t have an active offer. Launch a ₹${price} deal ${urgency} to capture this demand?`;

    cta = `Launch ₹${price} offer`;
    rationale = "Spike demand + no offer";
  }

  else if (action === "BOOST_OFFER") {
    message = `Search demand for "${trigger.keyword}" is rising in ${city}. Your offer is live but visibility can increase conversions. Boost it ${urgency}?`;

    cta = "Boost my offer";
    rationale = "Demand spike + existing offer";
  }

  else if (action === "RECOVERY") {
    const drop = trigger.drop_percent || 25;

    message = `Your orders dropped ${drop}% this week at ${name}. A ₹${price} limited-time offer can recover conversions quickly. Start ${urgency}?`;

    cta = "Recover sales now";
    rationale = "Sales drop";
  }

  else if (action === "FESTIVE") {
    message = `${trigger.festival_name} is approaching. Nearby businesses are already promoting deals. Create a festive campaign for ${name} ${urgency}?`;

    cta = "Create festive campaign";
    rationale = "Seasonal opportunity";
  }

  else if (action === "REACTIVATE") {
    message = `Customers inactive for ${customer?.inactive_days}+ days can be re-engaged with a ₹${price} comeback offer. Send it ${urgency}?`;

    cta = "Send comeback offer";
    rationale = "Customer inactivity";
  }

  else if (action === "IMPROVE_LISTING") {
    message = `Your rating is ${rating}. Better photos and reviews increase conversions significantly. Improve your listing ${urgency}?`;

    cta = "Improve my listing";
    rationale = "Low rating impact";
  }

  else {
    message = `Want to boost performance at ${name}? I can run a smart campaign ${urgency}.`;
    cta = "Start campaign";
    rationale = "Fallback";
  }

  // 🔥 CUSTOMER PERSONALIZATION
  if (customer?.type === "loyal") {
    message += " This helps retain loyal customers.";
  }

  if (customer?.type === "new") {
    message += " This attracts new customers.";
  }

  return {
    message,
    cta,
    send_as: "vera_assistant",
    suppression_key: `${merchant.id}_${action}_${today()}`,
    rationale
  };
}