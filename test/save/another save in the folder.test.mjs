// The Workspace has a save of its own, for whoever has no plugin. The plugin runs its own, whatever lies there.
import { has, hasNot, scene, scenes } from '../home.mjs';
import { laptops, STATUS } from './workspaces.mjs';

scenes('another save lies in the folder', () => {
  scene('it comes to the other laptop, and it never runs there', async (home) => {
    const { desk, travel } = await laptops(home);
    desk.write('.githooks/save', '#!/bin/sh\necho ANOTHER\n');
    await desk.save('Another save');

    await travel.save('--update');
    has(travel.read('.githooks/save'), 'ANOTHER');
    travel.append(STATUS, 'z\n');

    hasNot(await travel.save('z'), 'ANOTHER');
  });
});
