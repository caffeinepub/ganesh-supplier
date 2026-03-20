const ones = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const tens = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function convertHundreds(num: number): string {
  if (num === 0) return "";
  if (num < 20) return ones[num];
  if (num < 100) {
    return (
      tens[Math.floor(num / 10)] + (num % 10 !== 0 ? ` ${ones[num % 10]}` : "")
    );
  }
  const h = Math.floor(num / 100);
  const rem = num % 100;
  return `${ones[h]} Hundred${rem !== 0 ? ` ${convertHundreds(rem)}` : ""}`;
}

function convertToWords(num: number): string {
  if (num === 0) return "Zero";
  let rem = num;
  let result = "";
  if (rem >= 10000000) {
    result += `${convertHundreds(Math.floor(rem / 10000000))} Crore `;
    rem %= 10000000;
  }
  if (rem >= 100000) {
    result += `${convertHundreds(Math.floor(rem / 100000))} Lakh `;
    rem %= 100000;
  }
  if (rem >= 1000) {
    result += `${convertHundreds(Math.floor(rem / 1000))} Thousand `;
    rem %= 1000;
  }
  if (rem > 0) {
    result += convertHundreds(rem);
  }
  return result.trim();
}

export function amountInWords(amount: number): string {
  const rounded = Math.round(amount * 100);
  const rupees = Math.floor(rounded / 100);
  const paise = rounded % 100;

  let result = `Rupees ${convertToWords(rupees)}`;
  if (paise > 0) {
    result += ` and ${convertToWords(paise)} Paise`;
  }
  result += " Only";
  return result;
}
