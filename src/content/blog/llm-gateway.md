---
title: "What is an LLM Gateway? How one API talks to different models"
date: "2026-11-30"
published: true
tags: "llm, gateway, guide"
readTime: "6 min"
excerpt: "An LLM gateway is one front door between your app and every model provider. What it does, how a request flows through it, and how to run one with LiteLLM."
---

## What is an LLM gateway?

An `LLM gateway` is **one server that sits between your app and every model provider**.

Your app talks to the gateway. The gateway talks to OpenAI, Anthropic, Google, or a model you host yourself.

Think of a hotel front desk:

- guests never call the kitchen, the cleaners, or the taxi company directly
- they call the desk, and the desk routes the request
- the desk knows who is staying, what they are allowed to use, and what they owe

The gateway is that desk for model calls.

## Why do you need one?

Without a gateway, every app calls providers directly. That gets messy fast:

- each provider has its own API shape, so your code fills up with `if provider == ...`
- API keys end up copied into every app
- when a provider goes down, your app goes down with it
- nobody knows who spent how much

With a gateway:

- **one format** - your app always sends the same request
- **one place for keys** - apps never see the real provider keys
- **one place for rules** - limits, retries, fallbacks, logging
- **one bill view** - spend per user, per key, per model

Figure: llm-gateway-compare

## How does one request flow through it?

1. Your app sends a normal chat request to the gateway, with a model name like `smart-model`.
2. The gateway checks your key. Is it valid? Is it over budget?
3. It looks up what `smart-model` actually means. Maybe provider A, maybe provider B.
4. It translates your request into that provider's format and sends it.
5. If the provider fails or times out, it retries or switches to a backup.
6. It translates the answer back into one standard shape.
7. It logs the tokens used and the cost, then returns the answer.

Your app only ever sees steps 1 and 6.

Figure: llm-gateway-flow

## What does a gateway actually do?

### Unified API

Most gateways copy the **OpenAI request format**, because almost every tool already speaks it.

- same `messages` list, same response shape
- swap the model name, keep the code
- existing OpenAI SDKs work by just changing the base URL

### Routing

The name your app uses is an alias. The gateway decides what is behind it.

- send easy prompts to a cheap model and hard ones to a strong model
- spread traffic across several deployments of the same model
- move to a new model by editing one config line, not ten apps

### Retries and fallbacks

Providers rate-limit and fail. That is normal.

- **retry** - try the same model again after a short wait
- **fallback** - if it keeps failing, send the request to a different model
- **timeout** - stop waiting after a set time instead of hanging forever

Your users see a slower answer instead of an error.

### Keys and access control

- real provider keys live only inside the gateway
- each team or app gets its own **virtual key**
- a virtual key can have a budget, a rate limit, and a list of allowed models
- revoke one key without touching anything else

### Cost and usage tracking

Every request passes through one place, so the gateway can count:

- tokens in and tokens out
- cost per request
- spend per key, per user, per model

This is how you find out which feature quietly burned the budget.

### Caching and logging

- **caching** - an identical request can be answered from memory, with no model call
- **logging** - every prompt and answer can be sent to a tool like Langfuse for debugging

## Gateway vs calling the provider directly

|  | Direct call | Gateway |
| --- | --- | --- |
| Providers | one SDK per provider | one API for all |
| Provider outage | your app fails | falls back to a backup |
| Keys | spread across apps | held in one place |
| Spend view | per provider dashboard | one combined view |
| Extra moving part | none | one more server to run |

Honest tradeoff: a gateway adds a hop and a server to maintain. For one small app with one provider, calling directly is fine. The gateway pays off when you have several apps, several models, or several people.

## How do you try it? (LiteLLM)

`LiteLLM` is an open-source gateway you can run yourself.

1. Install it:

Run: uv tool install 'litellm[proxy]'

2. Set your provider key:

Run: export OPENAI_API_KEY="your-key"

3. Create a file called `config.yaml`:

    model_list:
      - model_name: smart-model
        litellm_params:
          model: openai/your-model-name
          api_key: os.environ/OPENAI_API_KEY

Here `smart-model` is the alias your apps will use. `openai/your-model-name` is the real model behind it. Swap in any model your key can use.

4. Start the gateway:

Run: litellm --config config.yaml

It starts on `http://0.0.0.0:4000`.

5. Send a request:

Run: curl -X POST 'http://0.0.0.0:4000/chat/completions' -H 'Content-Type: application/json' -d '{"model": "smart-model", "messages": [{"role": "user", "content": "Hello from my gateway"}]}'

The reply comes back in the OpenAI shape. The text is in `choices[0].message.content`.

If you set a `master_key` in the config, add an `Authorization: Bearer` header to that request.

To add virtual keys, budgets and the admin UI, add a database to the config. The quickstart below walks through it.

### What to try next

- add a second model under the same `model_name` and watch the traffic split
- add a backup model and a fallback, then break the first key on purpose
- check the cost the gateway reports for each call

## Gateway or router?

You will hear both words.

- a **router** is a library inside your app that picks a model
- a **gateway** is a separate server that many apps share

LiteLLM can be either. Use the library for one app. Use the gateway when a team shares it.

## Where to go next

Try it by hand first: run the five steps above, send three requests, then point the same request at a second model by only changing the alias.

Then go deeper:

- **Concept** - [What is an AI gateway?](https://langfuse.com/resources/engineering/llm-gateway) (Langfuse): the clearest plain explanation
- **Hosted version** - [OpenRouter quickstart](https://openrouter.ai/docs/quickstart): one API key for many models, nothing to host
- **Self-hosted** - [LiteLLM gateway quickstart](https://docs.litellm.ai/docs/learn/gateway_quickstart): the exact steps used above, plus keys and the UI
- **Full docs** - [LiteLLM AI Gateway](https://docs.litellm.ai/docs/simple_proxy): retries, fallbacks, budgets, logging

## My advice for a first project

Take any small script that calls one model, and point it at a local gateway instead. Then change the model behind the alias without touching the script.

That is the whole point.

until the next one, keep noticing patterns.
