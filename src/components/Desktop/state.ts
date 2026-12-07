import { initialRect } from './geometry';
import type { AppId, Mode, Rect, Size, WinState } from './types';

export const WORKSPACES = 3;

export interface State {
    wins: WinState[];
    focusedId: string | null;
    zTop: number;
    workspace: number;
    nextId: number;
}

export const initialState: State = {
    wins: [],
    focusedId: null,
    zTop: 10,
    workspace: 1,
    nextId: 0,
};

export type Action =
    | { type: 'open'; app: AppId; bounds: Size }
    | { type: 'close'; id: string }
    | { type: 'focus'; id: string }
    | { type: 'minimize'; id: string }
    | { type: 'rect'; id: string; rect: Rect }
    | { type: 'mode'; id: string; mode: Mode }
    | { type: 'workspace'; n: number }
    | { type: 'moveToWorkspace'; id: string; n: number }
    | { type: 'closeAll' };

/** Janela visível mais alta (maior z) do workspace, para receber o foco. */
function topOf(wins: WinState[], workspace: number): string | null {
    let best: WinState | undefined;
    for (const w of wins) {
        if (w.workspace !== workspace || w.minimized) continue;
        if (!best || w.z > best.z) best = w;
    }
    return best?.id ?? null;
}

/** Foca a janela, restaurando-a e trocando de workspace se preciso. */
function reveal(state: State, id: string): State {
    const target = state.wins.find((w) => w.id === id);
    if (!target) return state;
    if (
        state.focusedId === id &&
        !target.minimized &&
        state.workspace === target.workspace
    ) {
        return state;
    }
    const z = state.zTop + 1;
    return {
        ...state,
        workspace: target.workspace,
        zTop: z,
        focusedId: id,
        wins: state.wins.map((w) =>
            w.id === id ? { ...w, minimized: false, z } : w,
        ),
    };
}

export function reducer(state: State, a: Action): State {
    switch (a.type) {
        case 'open': {
            // Só o terminal aceita várias instâncias.
            const existing =
                a.app === 'terminal'
                    ? undefined
                    : state.wins.find((w) => w.app === a.app);
            if (existing) return reveal(state, existing.id);

            const z = state.zTop + 1;
            const id = `${a.app}-${state.nextId}`;
            const win: WinState = {
                id,
                app: a.app,
                rect: initialRect(a.app, state.nextId, a.bounds),
                z,
                minimized: false,
                mode: 'normal',
                workspace: state.workspace,
            };
            return {
                ...state,
                wins: [...state.wins, win],
                focusedId: id,
                zTop: z,
                nextId: state.nextId + 1,
            };
        }

        case 'close': {
            const wins = state.wins.filter((w) => w.id !== a.id);
            return {
                ...state,
                wins,
                focusedId:
                    state.focusedId === a.id
                        ? topOf(wins, state.workspace)
                        : state.focusedId,
            };
        }

        case 'focus':
            return reveal(state, a.id);

        case 'minimize': {
            const wins = state.wins.map((w) =>
                w.id === a.id ? { ...w, minimized: true } : w,
            );
            return {
                ...state,
                wins,
                focusedId:
                    state.focusedId === a.id
                        ? topOf(wins, state.workspace)
                        : state.focusedId,
            };
        }

        case 'rect':
            return {
                ...state,
                wins: state.wins.map((w) =>
                    w.id === a.id ? { ...w, rect: a.rect, mode: 'normal' } : w,
                ),
            };

        case 'mode':
            return {
                ...state,
                wins: state.wins.map((w) =>
                    w.id === a.id ? { ...w, mode: a.mode } : w,
                ),
            };

        case 'workspace':
            if (state.workspace === a.n) return state;
            return {
                ...state,
                workspace: a.n,
                focusedId: topOf(state.wins, a.n),
            };

        case 'moveToWorkspace': {
            const wins = state.wins.map((w) =>
                w.id === a.id ? { ...w, workspace: a.n } : w,
            );
            return {
                ...state,
                wins,
                focusedId:
                    state.focusedId === a.id
                        ? topOf(wins, state.workspace)
                        : state.focusedId,
            };
        }

        case 'closeAll':
            return { ...state, wins: [], focusedId: null };
    }
}
