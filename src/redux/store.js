import { configureStore } from '@reduxjs/toolkit';
import plannerReducer from './plannerSlice';
import watchlistReducer from './watchlistSlice';

export const store = configureStore({

    reducer: {
        planner: plannerReducer,
        watchlist: watchlistReducer,
    }

});