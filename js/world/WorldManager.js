import { createWorld1 } from './World1.js';
import { createWorld2 } from './World2.js';
import { createWorld3 } from './World3.js';
import { createWorld4 } from './World4.js';
import { createWorld5 } from './World5.js';

export class WorldManager {
    constructor() {
        this.currentWorld = null;
    }

    loadWorld(worldId) {
        switch (Number(worldId)) {
            case 2:
                this.currentWorld = createWorld2();
                break;
            case 3:
                this.currentWorld = createWorld3();
                break;
            case 4:
                this.currentWorld = createWorld4();
                break;
            case 5:
                this.currentWorld = createWorld5();
                break;
            case 1:
            default:
                this.currentWorld = createWorld1();
                break;
        }
        return this.currentWorld;
    }

    getAreaName(x) {
        if (!this.currentWorld?.areas) return '';
        for (const area of this.currentWorld.areas) {
            if (x >= area.minX && x < area.maxX) return area.name;
        }
        return this.currentWorld.areas[this.currentWorld.areas.length - 1].name;
    }
}
