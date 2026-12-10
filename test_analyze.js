import fs from 'fs';
import { analyze } from './dist/server.cjs';

// Oh wait, analyze isn't exported from server.cjs. Let's just run an API endpoint to force a scan.
