/** Public candidate reports behind the company tags. Only tag a company if one of these names the question. */
const handbook = (company: string) => `https://www.frontendinterviewhandbook.com/companies/${company}-front-end-interview-questions`;

export const SOURCES = {
  airbnb: handbook("airbnb"),
  amazon: handbook("amazon"),
  amazonReports: "https://www.fastprep.io/experience/2025-amazon-frontend-oa-interviews-25-experiences-part-1-cs59praq1p",
  atlassian: handbook("atlassian"),
  google: handbook("google"),
  linkedin: handbook("linkedin"),
  meta: handbook("meta"),
  microsoft: handbook("microsoft"),
  uber: handbook("uber"),
  uberSenior: "https://devtools.tech/blog/uber-senior-frontend-interview-experience---rid---HhAZPA5jvh67sTfzr8cw",
  flipkartChat:
    "https://www.frontendgeek.com/interview-experience/frontend-interview-experience-at-flipkart-ui-engineer-1---3bd78736-afb8-4c5b-849e-99205628fcdc",
  flipkartCart: "https://www.glassdoor.com/Interview/Flipkart-UI-Developer-Interview-Questions-EI_IE300494.0,8_KO9,21.htm",
  swiggy: "https://interviewrecap.com/experiences/swiggy-frontend-engineer-interview-experience-mbwudc2t-1z",
  razorpayTabs: "https://leetcode.com/discuss/interview-question/6273899/razorpay-frontend-interview-experience-b-yvc8",
  razorpayPagination: "https://mocklingo.com/blogs/i-interviewed-at-razorpay-for-frontend",
} as const;
