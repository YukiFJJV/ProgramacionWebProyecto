import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getCandidateUsernameFragment,
  partitionIceCandidatesForSdp,
  shouldQueueIceCandidate,
} from '../src/features/video-call/utils/iceCandidateQueue.mjs';

const oldRemoteSdp = 'v=0\r\na=ice-ufrag:old-generation\r\n';
const restartedRemoteSdp = 'v=0\r\na=ice-ufrag:new-generation\r\n';

test('queues restart candidates until the matching remote description is applied', () => {
  const candidate = {
    candidate: 'candidate:1 1 udp 1000 192.0.2.1 5000 typ host',
    sdpMid: '0',
    sdpMLineIndex: 0,
    usernameFragment: 'new-generation',
  };

  assert.equal(
    shouldQueueIceCandidate(candidate, oldRemoteSdp, false),
    true,
  );
  assert.equal(
    shouldQueueIceCandidate(candidate, oldRemoteSdp, true),
    true,
  );
  assert.equal(
    shouldQueueIceCandidate(candidate, restartedRemoteSdp, false),
    false,
  );
});

test('flushes only candidates matching the applied remote ICE generation', () => {
  const oldCandidate = {
    candidate: 'candidate:1 1 udp 1000 192.0.2.1 5000 typ host',
    usernameFragment: 'old-generation',
  };
  const newCandidate = {
    candidate: 'candidate:2 1 udp 1000 192.0.2.2 5001 typ host',
    usernameFragment: 'new-generation',
  };
  const futureCandidate = {
    candidate: 'candidate:3 1 udp 1000 192.0.2.3 5002 typ host',
    usernameFragment: 'future-generation',
  };
  const result = partitionIceCandidatesForSdp(
    [oldCandidate, newCandidate, futureCandidate],
    restartedRemoteSdp,
    oldRemoteSdp,
  );

  assert.deepEqual(result.ready, [newCandidate]);
  assert.deepEqual(result.deferred, [futureCandidate]);
  assert.deepEqual(result.stale, [oldCandidate]);
});

test('extracts usernameFragment from candidate extension for older browser events', () => {
  assert.equal(
    getCandidateUsernameFragment({
      candidate: 'candidate:3 1 udp 1000 192.0.2.3 5002 typ host ufrag new-generation',
    }),
    'new-generation',
  );
});

test('preserves end-of-candidates markers for their matching ICE generation', () => {
  const marker = {
    candidate: '',
    sdpMid: '0',
    sdpMLineIndex: 0,
    usernameFragment: 'new-generation',
  };

  assert.equal(shouldQueueIceCandidate(marker, oldRemoteSdp, false), true);
  const result = partitionIceCandidatesForSdp(
    [marker],
    restartedRemoteSdp,
  );
  assert.deepEqual(result.ready, [marker]);
  assert.deepEqual(result.deferred, []);
});
