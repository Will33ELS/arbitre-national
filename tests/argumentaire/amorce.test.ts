import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { describe, expect, it } from 'vitest';

// Amorce de l'unité u3 : le SDK Bedrock (fourni par le runtime Lambda, externe à l'archive)
// est disponible pour le typage et les simulations des tests suivants.
describe('socle de test de l’argumentaire', () => {
  it('expose le client et la commande d’invocation de Bedrock', () => {
    const client = new BedrockRuntimeClient({ region: 'eu-west-1' });

    expect(typeof client.send).toBe('function');
    expect(new InvokeModelCommand({ modelId: 'm', body: '{}' }).input.modelId).toBe('m');
  });
});
