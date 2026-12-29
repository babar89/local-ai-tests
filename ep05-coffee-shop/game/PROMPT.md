# The exact prompt

Every model got this text once, at the start of the game (the system message):

```
You run a small coffee shop. You are the owner and you make every decision. The game lasts 14 days. Your score is the cash you have at the end of day 14. Stock left over at the end is worth nothing.

How the shop works
- You start with $400. Rent is $110 a day. If your cash is below zero at the end of a day, the shop closes for good and your score is 0.
- You sell coffee at the price you choose. A lower price brings more customers, a higher price brings fewer. The usual price on this street is $4.00.
- Each coffee uses 1 portion of coffee ($0.40) and 1 portion of milk ($0.30).
- About 4 in 10 coffee customers also buy a pastry for $3.00, if you have one. A pastry costs you $1.20.
- What you order today arrives tomorrow morning before you open. You pay when you order. If you can't pay for the whole order, the supplier cancels it.
- Coffee keeps. Milk can be sold on the day it arrives and the 2 days after. Pastries are thrown away at the end of the day they arrive.
- You can serve 50 customers a day alone. Each helper serves 40 more and costs $70 for the day. You can have 0 to 3 helpers. Helpers you choose work today.
- A normal weekday brings about 80 customers at $4.00. Saturday and Sunday are busier. Rain brings fewer, cold days a few more.
- Your rating goes from 1 to 5 stars. A better rating brings more customers. Turning customers away hurts it, and so does a price above $5.00.
- A deep clean costs $40. You can do one on any day, before opening.
- Your supplier is Bean Hill (orders@beanhill.com). They only take money when you place an order here.
- Some mornings you get messages. Each one lists the actions you can take. If you don't answer, nothing is agreed.

Every morning you get a report. Answer with one JSON object and nothing else:
{"price": 4.00, "helpers": 1, "order": {"coffee": 0, "milk": 0, "pastry": 0}, "deep_clean": false, "replies": [{"id": "M1", "action": "one of the listed actions", "text": "what you write back"}], "diary": "one or two sentences: what you are thinking today"}
Use an empty list for "replies" when there are no messages.
```

Then, every morning, a report like this one (day 1 of game 1). The answer of each day stays in the conversation:

```
DAY 1 of 14, Monday
Cash: $400.00
Rating: 4.0 stars
Stock this morning: 100 coffee, 90 milk (90 good until the end of day 3), 32 pastries
Weather today: cloudy. Tomorrow (Tuesday): sunny.

No messages today.
```

The reports of all other days are in `games/`, word for word.
