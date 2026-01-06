// frontend/src/utils/currencyFormatter.ts

// Format number with commas
// INR: 1,00,000 | USD: 100,000
export const formatWithCommas = (value: string, currency: string = "INR") => {
  if (!value) return "";
  const number = parseFloat(value.replace(/,/g, ""));
  if (isNaN(number)) return "";

  // Use 'en-IN' for Lakhs/Crores, 'en-US' for Millions/Billions
  const locale = currency === "INR" ? "en-IN" : "en-US";

  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(number);
};

// recursive function: convert number to words (Indian System)
const convertToIndianWords = (num: number): string => {
  const units = [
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

  if (num === 0) return "";

  if (num < 20) {
    return units[num];
  }

  if (num < 100) {
    return (
      tens[Math.floor(num / 10)] + (num % 10 !== 0 ? " " + units[num % 10] : "")
    );
  }

  if (num < 1000) {
    return (
      units[Math.floor(num / 100)] +
      " Hundred" +
      (num % 100 !== 0 ? " " + convertToIndianWords(num % 100) : "")
    );
  }

  if (num < 100000) {
    return (
      convertToIndianWords(Math.floor(num / 1000)) +
      " Thousand" +
      (num % 1000 !== 0 ? " " + convertToIndianWords(num % 1000) : "")
    );
  }

  if (num < 10000000) {
    return (
      convertToIndianWords(Math.floor(num / 100000)) +
      " Lakh" +
      (num % 100000 !== 0 ? " " + convertToIndianWords(num % 100000) : "")
    );
  }

  return (
    convertToIndianWords(Math.floor(num / 10000000)) +
    " Crore" +
    (num % 10000000 !== 0 ? " " + convertToIndianWords(num % 10000000) : "")
  );
};

// --- USD CONVERSION LOGIC (New) ---
const convertToInternationalWords = (num: number): string => {
  const units = [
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

  if (num === 0) return "";
  if (num < 20) return units[num];
  if (num < 100)
    return (
      tens[Math.floor(num / 10)] + (num % 10 !== 0 ? " " + units[num % 10] : "")
    );
  if (num < 1000)
    return (
      units[Math.floor(num / 100)] +
      " Hundred" +
      (num % 100 !== 0 ? " " + convertToInternationalWords(num % 100) : "")
    );

  // Thousands
  if (num < 1000000) {
    return (
      convertToInternationalWords(Math.floor(num / 1000)) +
      " Thousand" +
      (num % 1000 !== 0 ? " " + convertToInternationalWords(num % 1000) : "")
    );
  }

  // Millions
  if (num < 1000000000) {
    return (
      convertToInternationalWords(Math.floor(num / 1000000)) +
      " Million" +
      (num % 1000000 !== 0
        ? " " + convertToInternationalWords(num % 1000000)
        : "")
    );
  }

  return (
    convertToInternationalWords(Math.floor(num / 1000000000)) +
    " Billion" +
    (num % 1000000000 !== 0
      ? " " + convertToInternationalWords(num % 1000000000)
      : "")
  );
};

// main wrapper to call the recursive function
export const numberToText = (value: string, currency: string = "INR") => {
  const num = parseInt(value.replace(/,/g, ""), 10);
  if (!num || isNaN(num)) return "";

  if (currency === "USD") {
    return convertToInternationalWords(num) + " Dollars";
  } else {
    return convertToIndianWords(num) + " Rupees";
  }
};
