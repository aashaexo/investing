export type LessonId =
  | "cashflow"
  | "emergency"
  | "inflation"
  | "compounding"
  | "allocation"
  | "debt"
  | "freedom";

export interface LessonMeta {
  id: LessonId;
  num: string;
  shortTitle: string;
  title: string;
  plainSummary: string;
  tagline: string;
  rules: string[];
  formulaNote: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const LESSONS: LessonMeta[] = [
  {
    id: "cashflow",
    num: "01",
    shortTitle: "Salary Split",
    title: "How to Split Your Salary",
    plainSummary: "Before investing, you need money left over every month. Move your savings out on salary day first.",
    tagline: "Keep money left over every month.",
    rules: [
      "Save first on salary day, spend what is left.",
      "Try to save at least 20% of what hits your bank.",
      "Saving more each month matters more than picking lucky stocks.",
    ],
    formulaNote:
      "Monthly Savings = Monthly Income minus Monthly Spend. A simple starting split is 50% bills, 30% fun, 20% investing.",
    quiz: {
      question: "What grows your money fastest in your first 5 years of working?",
      options: [
        "Guessing one lucky stock",
        "Saving a bigger chunk of your salary each month",
        "Waiting for a big bonus to start",
      ],
      correctIndex: 1,
      explanation: "Early on, how much you save every month grows your wealth faster than chasing higher returns.",
    },
  },
  {
    id: "emergency",
    num: "02",
    shortTitle: "Backup Cash",
    title: "Your Emergency Cash",
    plainSummary: "Keep 6 months of basic bills in safe cash. That way a job loss or medical bill never forces you to sell investments.",
    tagline: "Save 6 months of bills before investing.",
    rules: [
      "Save 6 months of living costs in safe, easy-to-reach cash.",
      "Keep 2 months in your bank and 4 months in a safe liquid fund.",
      "Never put emergency money in stocks.",
    ],
    formulaNote:
      "Months Covered = Your Savings divided by Monthly Spend. Aim for 6 months if you have a steady job.",
    quiz: {
      question: "Where should your emergency cash stay?",
      options: [
        "In high-risk stocks",
        "In a bank account or safe liquid fund",
        "Locked away for 5 years",
      ],
      correctIndex: 1,
      explanation: "Emergency cash needs to be 100% safe and ready the same day you need it.",
    },
  },
  {
    id: "inflation",
    num: "03",
    shortTitle: "Rising Prices",
    title: "Why Prices Keep Rising",
    plainSummary: "Prices go up every year (this is called inflation). Money sitting in a normal bank account buys less over time.",
    tagline: "Idle bank cash buys less every year.",
    rules: [
      "At 6% yearly price rise, things cost twice as much in 12 years.",
      "A 3% bank account loses buying power every year.",
      "Your money needs to grow faster than rising prices.",
    ],
    formulaNote:
      "Every year, prices rise by the inflation rate. To grow real wealth, your investments must earn more than inflation.",
    quiz: {
      question: "If prices rise 6% a year and your bank pays 3%, what happens?",
      options: [
        "Your money buys 3% more",
        "Your money buys the same",
        "Your money buys 3% less each year",
      ],
      correctIndex: 2,
      explanation: "Your bank number looks bigger, but it buys fewer groceries and bills each year.",
    },
  },
  {
    id: "compounding",
    num: "04",
    shortTitle: "Monthly SIP",
    title: "How Money Multiplies",
    plainSummary: "A SIP means auto-investing a fixed amount every month. Over time, your profits start earning their own profits.",
    tagline: "Auto-invest every month and let time work.",
    rules: [
      "Set up an automatic monthly SIP so you never forget.",
      "Starting 5 years early beats investing twice as much later.",
      "The biggest growth happens in the later years, so stay patient.",
    ],
    formulaNote:
      "Each month, your new deposit plus all past profits earn returns together. That snowball effect is compounding.",
    quiz: {
      question: "Why does waiting 5 years to start investing cost so much?",
      options: [
        "Apps charge higher fees later",
        "You lose the biggest snowball years at the end",
        "Banks block older investors",
      ],
      correctIndex: 1,
      explanation: "Waiting cuts off the biggest growth years at the end of your timeline.",
    },
  },
  {
    id: "allocation",
    num: "05",
    shortTitle: "Where to Invest",
    title: "Where to Put Your Money",
    plainSummary: "Do not put all your money in one place. Use safe deposits for short goals and simple index funds for long goals.",
    tagline: "Match each rupee to when you need it.",
    rules: [
      "Need it within 3 years: keep it in safe FDs or debt funds.",
      "Need it after 7+ years: put it in a simple broad index fund.",
      "Keep about 10% in gold to steady the ride when stocks dip.",
    ],
    formulaNote:
      "An index fund lets you own the top 50 companies in one click with tiny fees. Reset your mix once a year.",
    quiz: {
      question: "Why do most beginners start with an index fund?",
      options: [
        "It never goes down",
        "Low fees and instant mix of top companies",
        "It doubles money in 1 year",
      ],
      correctIndex: 1,
      explanation: "One index fund spreads your money across top companies at very low cost.",
    },
  },
  {
    id: "debt",
    num: "06",
    shortTitle: "Loans & EMIs",
    title: "How Loans & EMIs Trap You",
    plainSummary: "When you buy on EMI or carry credit card debt, you pay extra interest every month instead of growing your own money.",
    tagline: "High interest works against you fast.",
    rules: [
      "Always pay your full credit card bill (36% interest drains you).",
      "Before taking an EMI, check what that same monthly amount grows into.",
      "Pay off expensive loans (above 10%) before investing extra cash.",
    ],
    formulaNote:
      "Your EMI pays back the loan plus bank interest. Investing that same monthly payment grows wealth for you instead of the bank.",
    quiz: {
      question: "You have extra cash and an unpaid 36% credit card bill. Best first move?",
      options: [
        "Invest it in stocks first",
        "Pay off the credit card bill first",
        "Leave it in a 3% bank account",
      ],
      correctIndex: 1,
      explanation: "Clearing a 36% debt saves you 36% guaranteed. No safe investment beats that.",
    },
  },
  {
    id: "freedom",
    num: "07",
    shortTitle: "Quit Number",
    title: "When Can You Stop Working?",
    plainSummary: "Once you save 25 times your yearly living costs, you can take out 4% a year and live off your investments.",
    tagline: "Save 25x yearly spend so money pays your bills.",
    rules: [
      "Target = 25 times your yearly expenses (adjusted for future prices).",
      "Spending less today shrinks your target by 300x the monthly cut.",
      "You do not need to be a billionaire to stop working for a paycheck.",
    ],
    formulaNote:
      "Quit Target = Yearly Spend x 25, increased for future rising prices up to your goal age.",
    quiz: {
      question: "Using the 25x rule, cutting ₹5,000/month in bills lowers your target by:",
      options: ["₹60,000", "₹15,00,000", "₹5,00,000"],
      correctIndex: 1,
      explanation: "₹5,000/month is ₹60,000 a year. Multiply by 25 and you need ₹15,00,000 less.",
    },
  },
];
