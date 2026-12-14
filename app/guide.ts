export type GuideAnswer = {text:string; href:string; label:string};

/** A small navigation guide; this does not use or claim to be an AI model. */
export function guideAnswer(question:string): GuideAnswer {
  const q=question.toLowerCase().normalize('NFKC');
  if (/retir|retri|pension|annuity|निवृत्ती|निवृत्ति|पेंशन/.test(q)) return {text:'For retirement, start by considering when you plan to retire, the income you may need and any existing savings. Shivaji Shinde can discuss available options and their policy terms with you.',href:'#retirement',label:'Explore retirement planning'};
  if (/calcul|estimate|project|simulation|simulat|गणना/.test(q)) return {text:'Use the savings calculator to explore a monthly contribution or a target amount. The results depend on your assumptions and are not policy benefits.',href:'#calculator',label:'Open the calculator'};
  if (/health|medical|hospital|मेडिकल|आरोग्य|स्वास्थ्य/.test(q)) return {text:'For medical or health cover, discuss who needs cover and review exclusions, waiting periods, premiums and policy terms before deciding.',href:'#contact',label:'Ask about health cover'};
  if (/insurance|life cover|life policy|term plan|इंश्योरेंस|विमा|बीमा/.test(q)) return {text:'Life insurance can help provide financial protection for your family, subject to policy terms. Cover, premiums and eligibility depend on the product and your circumstances.',href:'#contact',label:'Discuss insurance'};
  if (/exist|policy|claim|renew|premium|पॉलिसी|प्रीमियम|दावा/.test(q)) return {text:'For questions about an existing policy, its premium or a claim, contact the advisor directly. Please do not type policy numbers or medical details into this guide.',href:'#contact',label:'Contact the advisor'};
  if (/video|watch|youtube|वीडियो|व्हिडिओ/.test(q)) return {text:'Browse videos from the advisor’s YouTube channel in the learning section.',href:'#learn',label:'See videos'};
  if (/address|office|location|dighi|pune|पत्ता|पुणे/.test(q)) return {text:'The office and contact details are listed in the contact section. You can call before visiting.',href:'#contact',label:'See contact details'};
  if (/call|appoint|contact|book|meeting|फोन|भेट|संपर्क/.test(q)) return {text:'You can call, use WhatsApp, or send a request for a conversation. A request is not a confirmed appointment.',href:'#contact',label:'See contact options'};
  return {text:'I can help you find information about retirement, life insurance, health cover, videos or contact details. For a question about a specific policy, please contact the advisor.',href:'#contact',label:'Contact the advisor'};
}
