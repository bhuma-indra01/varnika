// Indian states and union territories by PIN code prefix. The longest matching prefix wins.
const RANGES = `11:Delhi;121-136:Haryana;14-15:Punjab;160:Chandigarh;17:Himachal Pradesh;18-19:Jammu and Kashmir;194:Ladakh;
20-28:Uttar Pradesh;2443-2449:Uttarakhand;2467:Uttar Pradesh;246:Uttarakhand;248-249:Uttarakhand;2476:Uttarakhand;2623-2625:Uttarakhand;263:Uttarakhand;
30-34:Rajasthan;36-39:Gujarat;3962:Dadra and Nagar Haveli and Daman and Diu;40-44:Maharashtra;403:Goa;45-48:Madhya Pradesh;49:Chhattisgarh;
50:Telangana;51-53:Andhra Pradesh;56-59:Karnataka;60-64:Tamil Nadu;6050:Puducherry;6096:Puducherry;67-69:Kerala;68255:Lakshadweep;
70-74:West Bengal;737:Sikkim;744:Andaman and Nicobar Islands;75-77:Odisha;78:Assam;790-792:Arunachal Pradesh;793-794:Meghalaya;795:Manipur;796:Mizoram;797-798:Nagaland;799:Tripura;
80-85:Bihar;814-816:Jharkhand;822:Jharkhand;825-835:Jharkhand`;

const PREFIXES = new Map();
for (const part of RANGES.split(';')) {
  const [range, state] = part.trim().split(':');
  const [from, to = from] = range.split('-');
  for (let n = Number(from); n <= Number(to); n++) PREFIXES.set(String(n), state);
}

export const STATES = [...new Set(PREFIXES.values())].sort();

export function stateOf(pin) {
  if (!/^[1-9]\d{5}$/.test(pin)) return '';
  for (let size = 5; size >= 2; size--) {
    const state = PREFIXES.get(pin.slice(0, size));
    if (state) return state;
  }
  return '';
}
