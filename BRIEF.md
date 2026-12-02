# AI BORO

Working name. The public name was not chosen. This file is the design read and the meeting, and the page is built against it.

The wordmark on the site is AI BORO so a later name is a swap, not a rebuild.

## Where this sits

This folder is its own repo. It is not the older site in `WEB_SITE`, which is a cream, editorial brochure for AgentOrgs ("your systems, combined into one"). The November 30 meeting describes a different firm and a different page. That older site stays as it is.

## What OpenBot is actually doing

[openbot.run](https://openbot.run) is a dark, scroll-choreographed product page. Three things matter.

The first screen is a product demo. A lilac beam, a huge "Meet OpenBot," and a pinned preview of the app: a team lead, a model picker, subagents running. That preview stays stuck while the page moves.

The next screen is a full-bleed canvas. Dozens of small colored agents sit on dotted links, particles travel the links, and the OpenBot mark sits in the web. The line over it is the one worth keeping: each agent has its own role, they message each other, hand off work, and share files.

The craft is the scroll. Sections pin, type scales, and the picture changes as you move. It feels considered. It does not feel like a template.

What this site takes is the web and the scroll. What it leaves is the app window. On OpenBot's marketing page the web is ambient: clicking the canvas, including the central mark, does not open a second state. The click behavior on this site is ours.

The palette stays near-black and warm white, set in a star field. OpenBot's lilac is not borrowed. A lilac reskin would read as an agent product.

## What the meeting decided

The firm is the white-glove house between a pure SEO agency and a pure agent product. One place does the ranking, the visibility inside the chat models, the paid ads, the interlinking, and the connections between tools. The people are marketers with decades in the work and the engineers who turn that judgment into a system. The thing being sold is that system and the humans who stay responsible for it.

The voice is plain and high. A plumbing franchise owner should feel the firm is real before anyone walks into the room. The page does not call itself an AI company, does not print a multiplier, and does not show a chatbot. Those pictures train a visitor to think the product is a bot.

The page, in order:

1. The door is a URL. Name and company are not the first ask. The URL is enough to look the business up.
2. The read is immediate, then a line in their trade. A plumber gets "You do the plumbing. Everything else is on us."
3. The pitch sits above an audit that is already there and blurred. Name, phone, and email reveal it. That is the only lead form.
4. Under that, their mark is the center of a star field. Around it: Google, Bing, Ads, ChatGPT, Perplexity, Gemini, paid media. The first click opens the net. The second click draws the data into the center.
5. The scroll keeps moving with them. The camera drifts through the field. A new star joins. Then the loop: it gets smarter, and the shape of a company growing.
6. Proof, then the close that asks for the meeting. A short film has a slot at the top of the story. There is no film yet, so the slot is a still.

Also decided, so the page does not drift:

- Connections get built even when the old software has no interface.
- Humans keep the decisions. Guardrails are code, written as the thing wanted, not as a growing list of bans.
- New work is offered as a service. It is not announced as an agent.
- The OpenBot fork, the Grok wrapper, AWS, and the CRM are the company behind the site. They are not this build.

## What is still open

- The public name. Nulu is dead. Loop is the idea and not the word. Ananta, a Sanskrit word for endless, was nominated. Oros Solutions was the earlier favorite. A second word can make a taken first word usable, as long as the first word is not already a brand in this category. The domain is a .com when one is bought. Nothing here depends on the letters.
- The real audit engine. This version does not crawl the URL.
- Which clients may be named. The proof uses the shape of work already done, and does not put a client's name on the page.

## How the first version behaves

Prepared readings, matched from the hostname:

- A plumber. `harper-and-sons-plumbing.com`. "You do the plumbing. Everything else is on us."
- A steel builder. `field-and-iron-steel.com`. "You raise the buildings. Everything else is on us."
- A fleet. `northline-freight.com`. "You move the work. Everything else is on us."
- An electrician. `lumen-electric.com`. "You do the electrical. Everything else is on us."

Any other hostname is read from its name. "You run {Name}. Everything else is on us."

The audit is a designed report for that business. It says what will be measured: search, ads, chat-model visibility, and the links between the tools. The figures are not invented. They stay blurred, with the line "Measured once we are in." Unlocking the gate reveals the writing. It does not reveal fake ranks.

The lead is kept in the browser under `localStorage` key `ai-boro-lead`. The payload, ready for the CRM when there is an endpoint:

```json
{
  "name": "",
  "phone": "",
  "email": "",
  "host": "",
  "company": "",
  "trade": "",
  "at": ""
}
```

Changing the URL locks the report again, so the blur can be shown twice. The fields stay filled.

The network is one canvas. Their initials sit on the mark. The first click spreads the seven channels. The second click runs the particles inward. A third click gathers the net so the room can play it again. Scroll through the pinned field moves the camera, and a star called "The next thing" joins from outside.

The loop is four beats: read, connect, learn, return. Beside them, a rising line. The caption says it is an illustration, not a forecast.

The proof is three shapes, with no client named:

- From the inbox into the books. Invoices arrive as PDFs, some of them scans. The program reads the vendor, the amounts, and the purchase order, and a person accepts the match before it becomes a bill.
- A tracker with no door. A fleet system has no interface a program can call. The reports are pulled by driving the site the way a dispatcher would.
- Eleven hundred tasks. A construction schedule of that size opens in the browser with the links, the crews, and the calendars intact, and is solved again, including the critical path, as someone types.

The close asks them to sit down. If they have left a name, it says so. If they have not, it returns them to the audit. There is no second form.

## Out of this pass

A live crawler. A CRM. A produced film. The OpenBot fork. Buying a domain. Creating the GitHub remote.
