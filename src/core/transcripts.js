// Transcripts of the connected calls, as a meeting recorder or Teams would produce them. Each agrees
// with the short note the rep typed after the call (data.js, HERO_CALLS). Keyed by call id.
// One line per turn: "Speaker: what they said". Everything here is made up.

export const TRANSCRIPTS = {
  'CALL-001': `Alex Morgan: Hi Dana, thanks for making time. I saw Northstar on the manufacturing webinar list and wanted to understand how you run operations today.
Dana Whitfield: Sure. I run operations across our six plants, four in Germany, one in Czechia and one in Poland.
Alex Morgan: What does a normal week look like for you on reporting?
Dana Whitfield: Honestly, painful. Every Monday each plant sends a production report in Excel. My team spends most of Monday merging them before the leadership meeting.
Alex Morgan: So by the time you see output and downtime it's already a week old.
Dana Whitfield: Exactly. If a line had a bad Wednesday, I hear about it the following Monday.
Alex Morgan: What runs underneath today? I understand you're on ECC.
Dana Whitfield: ECC 6.0, yes. And the end of mainstream maintenance is on the board agenda for Q1. Our CFO wants a plan, not a panic.
Alex Morgan: That's a common trigger. Is shop-floor visibility part of that plan, or is it purely the ERP move?
Dana Whitfield: For me it's the main reason to do anything. Moving ERP without fixing the shop floor would just be an expensive IT project.
Alex Morgan: Understood. Has anyone else talked to you about this?
Dana Whitfield: Infor reached out to some of our plant managers last year with their manufacturing suite. A couple of demos, but nothing came of it.
Alex Morgan: What made it stall?
Dana Whitfield: It felt like starting from zero. We have fifteen years of SAP processes.
Alex Morgan: That makes sense. Who else would be involved if you looked at this seriously?
Dana Whitfield: Sofia Brandt, our head of IT architecture, for sure. And Markus Lenz, the CFO, once there are numbers.
Alex Morgan: Would Sofia join a second call where we go deeper on a phased approach?
Dana Whitfield: Yes, she'd want that. Send me some times.
Alex Morgan: I will, and I'll include a short summary of how other manufacturers moved from ECC.
Dana Whitfield: Good. Keep it short, I don't read long PDFs.`,

  'CALL-002': `Alex Morgan: Dana, Sofia, thanks both. Sofia, Dana said you'd want to look at how a move could be phased.
Sofia Brandt: Yes. I want to be clear up front: I will not sign off a big-bang migration. We tried that with our warehouse system in 2019 and it cost us a quarter.
Alex Morgan: Fair. Most of our manufacturing customers go plant by plant, starting with one or two pilot plants.
Sofia Brandt: That's closer to what I have in mind. What does a pilot look like in practice?
Alex Morgan: RISE with SAP for the core, and Digital Manufacturing on the shop floor of the pilot plants first. The other plants stay on ECC until the pilot proves itself.
Dana Whitfield: And the shop-floor part is what I care about. If Digital Manufacturing is in scope, I'd rather stay with SAP.
Alex Morgan: It would be in scope from the first phase.
Sofia Brandt: What about timing? Our budget for 2027 is being set in January.
Alex Morgan: Then we should have a rough plan and a price range before Christmas.
Sofia Brandt: I should also tell you we're looking at Oracle Fusion Cloud ERP. Oracle offered us a reference visit at a German automotive supplier.
Alex Morgan: Thanks for being open about that. What did you think of the visit offer?
Sofia Brandt: It's useful to see a real plant. We'll probably go.
Alex Morgan: We can do the same. I'd like to propose a plant visit at one of our manufacturing customers in Baden-Württemberg.
Dana Whitfield: That would help. I'd rather see it on a real line than in slides.
Alex Morgan: I'll also send the IDC study on Digital Manufacturing. It has numbers on reporting time and downtime.
Sofia Brandt: Send it to both of us. I'll read the architecture parts.
Alex Morgan: Will do. Next step from my side: the IDC study this week and two dates for a plant visit.
Dana Whitfield: Perfect.`,

  'CALL-003': `Alex Morgan: Hi Dana, I saw your team spent some time on our pricing page this week. I thought I'd call rather than guess.
Dana Whitfield: Yes, that was me and Markus's analyst. We need a number before the budget round.
Alex Morgan: What exactly would help you most?
Dana Whitfield: A rough price range for RISE plus Digital Manufacturing for two pilot plants. Not a quote, just a range we can put in the plan.
Alex Morgan: I can get you that. Which two plants are you thinking of?
Dana Whitfield: Stuttgart and Ostrava. Stuttgart is the most complex, Ostrava has the worst reporting.
Alex Morgan: Good choice, that gives you a fair test. Will Markus be part of the decision on the range?
Dana Whitfield: Markus Lenz will join the next call. He wants to hear it directly, not through me.
Alex Morgan: That's the right way. I'd suggest a commercial call with him next week.
Dana Whitfield: There's one more thing you should know. Oracle came back to us. Their account lead said they can offer a 30% first-year discount.
Alex Morgan: Thanks for telling me. Did they say what that covers?
Dana Whitfield: The ERP subscription for the first year. Markus will ask if you can match it.
Alex Morgan: I can't promise a match on the call, but I'll come with options. The first year is only part of the cost; the move itself is the bigger number.
Dana Whitfield: That's what I told him. But he will still ask.
Alex Morgan: Understood. I'll prepare a comparison over three years and a first-year option.
Dana Whitfield: Good. Tuesday works for Markus.
Alex Morgan: Then the commercial call is next Tuesday with Markus. I'll send the invite today.
Dana Whitfield: Great, talk then.`,

  'CALL-004': `Alex Morgan: Hi Marta, thanks for taking the call. You mentioned loyalty data on the form you filled in.
Marta Kowalski: Yes. Our loyalty data is split across three tools: the app, the store tills and the e-mail system. None of them agree on who a customer is.
Alex Morgan: So a customer who buys in store and online looks like two people.
Marta Kowalski: Sometimes three. It makes personalised offers almost impossible.
Alex Morgan: How is the Customer Data Platform pilot going in the Netherlands?
Marta Kowalski: Well, actually. We matched about 70% of store and online customers in the first month.
Alex Morgan: That's a good start. What would you need to roll it out to all 420 stores?
Marta Kowalski: A clear case for the CIO. And a plan for the loyalty layer on top.
Alex Morgan: What runs your e-commerce today?
Marta Kowalski: Salesforce Commerce Cloud for the web shop. And Salesforce is pitching Data Cloud as the loyalty layer.
Alex Morgan: How do you see that?
Marta Kowalski: It's attractive because it's the same vendor as the shop. But our stores and finance run on SAP.
Alex Morgan: That's the key question: where the customer data should live, next to the shop or next to everything else.
Marta Kowalski: Exactly. I want to see both options properly.
Alex Morgan: I'd suggest a demo of Emarsys personalisation on top of the data platform, with store-level promotions.
Marta Kowalski: Yes, store-level is important to us. Book it.`,

  'CALL-005': `Alex Morgan: Marta, thanks for the time after the demo. What stayed with you?
Marta Kowalski: The store-level promotions part was the best thing I've seen this year. My regional managers would love it.
Alex Morgan: Glad to hear. What were the concerns?
Marta Kowalski: Not mine. Pieter de Vries, our CIO, thinks Salesforce Data Cloud is simpler because we already run Commerce Cloud.
Alex Morgan: Simpler in what sense, integration or running it day to day?
Marta Kowalski: Integration. He thinks connecting Data Cloud to Commerce Cloud is one click, and ours is a project.
Alex Morgan: It's a fair question. The other side is that your stores, loyalty points and finance are on SAP already.
Marta Kowalski: That's my argument too. But he wants it on paper.
Alex Morgan: Then let's give him a side-by-side on integration effort: what has to be connected in each option, and who does it.
Marta Kowalski: Yes. And it needs to be before the Q2 renewal, otherwise he'll just extend what we have.
Alex Morgan: When is the renewal decision?
Marta Kowalski: End of March. He'll decide in February.
Alex Morgan: Then I'll have the side-by-side to you by mid-January, and we can walk Pieter through it together.
Marta Kowalski: Good. Keep it honest, he'll spot marketing.
Alex Morgan: It will be. I'll include where Salesforce is genuinely simpler.
Marta Kowalski: That will help more than anything.`,

  'CALL-006': `Priya Shah: Hi Tomasz, this is Priya from SAP. You joined our GROW with SAP webinar on Tuesday.
Tomasz Nowak: Yes, hello. It was useful.
Priya Shah: What made you join?
Tomasz Nowak: We plan our fleets in spreadsheets. About 300 trucks, and the plan lives in four Excel files.
Priya Shah: And the transport system you use today?
Tomasz Nowak: The legacy TMS is end of life. The vendor stopped updates last year.
Priya Shah: So you have to replace it either way.
Tomasz Nowak: Yes. The question is with what, and when.
Priya Shah: Is there a budget for it yet?
Tomasz Nowak: Not confirmed. Our finance director, Ewa Zielinska, wants to see options first.
Priya Shah: What timeline are you thinking of?
Tomasz Nowak: First half of 2027. Before our busy season in the summer.
Priya Shah: Are you looking at other options?
Tomasz Nowak: A partner suggested Microsoft Dynamics 365 Business Central. They said it's cheaper.
Priya Shah: It can be, for finance alone. Would you like a short GROW with SAP brief that covers fleet planning and costs together?
Tomasz Nowak: Yes, by email please. I read things in the evening.
Priya Shah: I'll send it today.`,

  'CALL-007': `Alex Morgan: Lukas, thanks for calling back. I read about the Corvex announcement.
Lukas Meier: Yes. The acquisition closes in Q1. It's confirmed now.
Alex Morgan: What does it mean for your systems?
Lukas Meier: That's the big question. Corvex runs Oracle Fusion Cloud ERP group-wide.
Alex Morgan: And Vantage runs S/4HANA and IBP.
Lukas Meier: Exactly. And I want to keep them. IBP is the reason our forecast is good.
Alex Morgan: Who decides the target landscape after the close?
Lukas Meier: Their CIO, Anna Rossi. She'll own group IT.
Alex Morgan: Have you met her?
Lukas Meier: Once. She's pragmatic, but she'll lean towards one system for everyone.
Alex Morgan: When will the integration plan be fixed?
Lukas Meier: They want it by the end of Q1. So the window is now.
Alex Morgan: Then we need to reach Anna Rossi before that plan is fixed. Could you introduce us?
Lukas Meier: I can, but you need to bring something concrete. Not a sales pitch.
Alex Morgan: What would land with her?
Lukas Meier: What it costs to run both, and what we lose if IBP goes. Numbers.
Alex Morgan: I'll prepare that, and you tell me when the introduction makes sense.
Lukas Meier: Deal. Send me a draft first.`,

  'CALL-009': `Alex Morgan: Henrik, hi. You asked for the asset performance demo at E-world. Thanks for following up.
Henrik Olsen: Yes. Last winter was bad for us. Forty substations had unplanned downtime.
Alex Morgan: Forty, across how many in total?
Henrik Olsen: About 600. But those forty cost us a lot, and the regulator noticed.
Alex Morgan: How do you plan maintenance today?
Henrik Olsen: Mostly fixed intervals. We replace things on a calendar, not on condition.
Alex Morgan: That's exactly where asset performance management helps. Would a demo on your substation types be useful?
Henrik Olsen: Yes. I'll bring two engineers.
Alex Morgan: Are you looking at anything else?
Henrik Olsen: Our current integrator is proposing an Infor EAM upgrade. We already use Infor EAM for work orders.
Alex Morgan: That's useful to know. We can show how the two would work together, or instead.
Henrik Olsen: Please do. I don't want to throw away what works.
Alex Morgan: Which day suits you?
Henrik Olsen: I prefer Thursdays. Mondays and Tuesdays are full of incident reviews.
Alex Morgan: Thursday at 10:00?
Henrik Olsen: Thursday 10:00 is fine. Demo booked.`,

  'CALL-011': `Alex Morgan: Rachel, thanks for replying to my email. I'll keep this short, I know you prefer email.
Rachel Adeyemi: Appreciated. Ten minutes is fine.
Alex Morgan: You mentioned month-end close in your reply. How long does it take today?
Rachel Adeyemi: Twelve days, across five entities. It's too long.
Alex Morgan: And you're growing.
Rachel Adeyemi: Yes. We're expanding into four EU markets next year, so it'll get worse.
Alex Morgan: What are you looking at?
Rachel Adeyemi: The shortlist is GROW with SAP, NetSuite and Workday Financials.
Alex Morgan: Where do you lean?
Rachel Adeyemi: Honestly, Workday is the favourite with our CFO, James Hart. We already use Workday HCM, so he thinks it's the easy choice.
Alex Morgan: Understood. What would change his mind?
Rachel Adeyemi: A faster close and proof it works in the EU markets with their local reporting.
Alex Morgan: I can send a short case of a fintech that went from ten days to four.
Rachel Adeyemi: By email, please. I'll forward it to James.`,

  'CALL-012': `Alex Morgan: Camille, good to talk again after Sapphire.
Camille Laurent: Yes, thank you for following up so quickly.
Alex Morgan: At the booth you said forecast accuracy is the pain. Can you tell me more?
Camille Laurent: We have three subsidiaries on Business One. Each makes its own plan, and they don't share one.
Alex Morgan: So the group plan is a spreadsheet on top of three spreadsheets.
Camille Laurent: Exactly. Last quarter we were 18% off on our main product line.
Alex Morgan: That's where IBP helps: one plan across the subsidiaries.
Camille Laurent: That's what I want to see. But with our own data, not a demo company.
Alex Morgan: We can do that with an extract of last year's sales.
Camille Laurent: Good. I should tell you we're also talking to Microsoft about Dynamics 365 for the group.
Alex Morgan: For planning or for everything?
Camille Laurent: For everything, ERP included. Group IT likes having one vendor.
Alex Morgan: Then the demo should show planning first, since that's your pain, and how it fits whichever ERP you choose.
Camille Laurent: Yes. Send me what data you need.`,

  'CALL-013': `Jonas Weber: Hi Mads, Jonas from SAP. I saw the announcement about the rebrand.
Mads Jensen: Yes, we're Bluewater Maritime now. New name, new email domain from this month.
Jonas Weber: Congratulations. I'll update our records.
Mads Jensen: Thanks. Please use the new addresses.
Jonas Weber: You looked at Business Network for Logistics on our site. What caught your interest?
Mads Jensen: Carrier collaboration. We work with about 80 carriers and most updates come by email.
Jonas Weber: So booking changes and arrival times get lost in inboxes.
Mads Jensen: All the time. My team spends hours chasing them.
Jonas Weber: The network lets carriers update bookings directly. Would a short overview help?
Mads Jensen: Yes, something I can share with my director.
Jonas Weber: Are you looking at other tools for this?
Mads Jensen: Not yet. This is the first thing we've looked at.
Jonas Weber: Then I'll send an overview and a case from another shipping company.
Mads Jensen: Sounds good.`,

  'CALL-015': `Alex Morgan: Lucía, thanks for joining the Ariba webinar and for calling back.
Lucía Fernández: Yes. It's been a year since we last spoke.
Alex Morgan: Last year we lost on timing, I remember. What has changed?
Lucía Fernández: The budget is now approved for 2027. Procurement for all fourteen hospitals.
Alex Morgan: That's great news. What's the main goal?
Lucía Fernández: Control over indirect spend. Each hospital buys its own supplies and nobody sees the total.
Alex Morgan: Are you looking at other options again?
Lucía Fernández: Coupa is on the shortlist again. And this time they gave us a free spend analysis.
Alex Morgan: What did it show?
Lucía Fernández: That we spend about 9% more than we should on medical consumables. It was a good argument for the budget.
Alex Morgan: Understood. What would help you compare?
Lucía Fernández: A benchmark. What do other hospital groups of our size save in the first year?
Alex Morgan: I can get you a benchmark for groups of fourteen hospitals or so.
Lucía Fernández: Yes, that's exactly it. Fourteen hospitals.
Alex Morgan: I'll send it by the end of next week.`,

  'CALL-016': `Priya Shah: Hi Sean, Priya from SAP. You downloaded our guide on regulatory reporting.
Sean Murphy: Yes, I'm reading up on it. We're early, to be honest.
Priya Shah: That's fine. What's driving it?
Sean Murphy: New reporting rules next year. Our current setup is spreadsheets and a lot of manual checks.
Priya Shah: Are you looking at systems yet?
Sean Murphy: Our accountant suggested Microsoft Dynamics 365 Finance. That's as far as it's gone.
Priya Shah: Would a short regulatory reporting guide for your sector help?
Sean Murphy: Yes, send it over. I'll read it this month.
Priya Shah: I'll send it today, and check in after you've had a look.
Sean Murphy: Thanks.`,

  'CALL-017': `Jonas Weber: Hi Florian, Jonas from SAP. Thanks for picking up.
Florian Huber: Hi Jonas. I have a few minutes.
Jonas Weber: I wanted to follow up on customer service. How is the contact centre set up today?
Florian Huber: It runs on Salesforce Service Cloud. It works, but it doesn't talk to our billing on S/4HANA.
Jonas Weber: So agents switch screens to answer billing questions.
Florian Huber: Yes, all day. But I can't start anything now.
Jonas Weber: What's in the way?
Florian Huber: The budget cycle. Nothing new gets approved until Q2 2027.
Jonas Weber: Understood. Should I reconnect then?
Florian Huber: Yes, please reconnect after the budget cycle in Q2. Send me a reminder in March.
Jonas Weber: Will do. Thanks, Florian.`,
};
