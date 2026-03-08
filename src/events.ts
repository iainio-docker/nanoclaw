import { EventEmitter } from 'events';

export const nanoclawEvents = new EventEmitter();
nanoclawEvents.setMaxListeners(50);
