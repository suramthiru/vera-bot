export function getSmartPrice(category, merchant) {
  const base = {
    dentist: 299,
    salon: 199,
    restaurant: 149,
    gym: 499,
    pharmacy: 99
  };

  let price = base[category] || 199;
  const rating = merchant?.performance?.rating || 4.2;

  if (rating >= 4.5) price += 100;
  if (rating < 3.5) price -= 50;

  return Math.max(price, 49);
}

export function urgencyText(trigger) {
  if (trigger.type === "spike") return "right now";
  if (trigger.type === "festival") return "before the rush";
  if (trigger.type === "dip") return "today";
  return "now";
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}