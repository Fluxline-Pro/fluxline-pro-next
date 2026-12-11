'use strict';

/**
 * `mock` adapter: scripted, deterministic replies with no network. The default
 * for dev, test and CI. A flow can register a responder that turns the request
 * into a realistic reply (search-summary does); other flows get a fixed line.
 */

const responders = new Map();

/** Registers the scripted reply for one flow. `fn({ system, messages }) => string`. */
function registerMockResponder(flow, fn) {
  responders.set(flow, fn);
}

function estimateTokens(text) {
  return Math.ceil(String(text || '').length / 4);
}

async function complete({ flow, system, messages }) {
  const responder = responders.get(flow);
  const text = responder
    ? String(responder({ system, messages }) || '')
    : `Mock reply for ${flow}.`;
  const promptTokens =
    estimateTokens(system) +
    messages.reduce((sum, message) => sum + estimateTokens(message.content), 0);
  const completionTokens = estimateTokens(text);
  return {
    text,
    finishReason: 'stop',
    usage: {
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,
    },
  };
}

module.exports = { name: 'mock', complete, registerMockResponder };
