import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  managers: [],

  // Fetch Managers
  fetchManagersLoading: false,

  // Add Manager
  addManagerLoading: false,

  // Update Manager
  updateManagerLoading: false,

  // Toggle Manager Status
  toggleManagerStatusLoading: false,

  // Delete Manager
  deleteManagerLoading: false,
};

const managerSlice = createSlice({
  name: "managers",

  initialState,

  reducers: {
    // Fetch Managers
    fetchManagersStart: (state) => {
      state.fetchManagersLoading = true;
    },

    fetchManagersSuccess: (state, action) => {
      state.fetchManagersLoading = false;
      state.managers = action.payload;
    },

    fetchManagersFailure: (state) => {
      state.fetchManagersLoading = false;
      state.managers = [];
    },

    // Add Manager
    addManagerStart: (state) => {
      state.addManagerLoading = true;
    },

    addManagerSuccess: (state, action) => {
      state.addManagerLoading = false;
      state.managers.unshift(action.payload);
    },

    addManagerFailure: (state) => {
      state.addManagerLoading = false;
    },

    // Update Manager
    updateManagerStart: (state) => {
      state.updateManagerLoading = true;
    },

    updateManagerSuccess: (state, action) => {
      state.updateManagerLoading = false;

      const index = state.managers.findIndex(
        (manager) => manager._id === action.payload._id,
      );

      if (index !== -1) {
        state.managers[index] = action.payload;
      }
    },

    updateManagerFailure: (state) => {
      state.updateManagerLoading = false;
    },

    // Toggle Status
    toggleManagerStatusStart: (state) => {
      state.toggleManagerStatusLoading = true;
    },

    toggleManagerStatusSuccess: (state, action) => {
      state.toggleManagerStatusLoading = false;

      const manager = state.managers.find(
        (manager) => manager._id === action.payload.managerId,
      );

      if (manager) {
        manager.status = action.payload.status;
      }
    },

    toggleManagerStatusFailure: (state) => {
      state.toggleManagerStatusLoading = false;
    },

    // Delete Manager
    deleteManagerStart: (state) => {
      state.deleteManagerLoading = true;
    },

    deleteManagerSuccess: (state, action) => {
      state.deleteManagerLoading = false;

      state.managers = state.managers.filter(
        (manager) => manager._id !== action.payload,
      );
    },

    deleteManagerFailure: (state) => {
      state.deleteManagerLoading = false;
    },
  },
});

export const {
  fetchManagersStart,
  fetchManagersSuccess,
  fetchManagersFailure,

  addManagerStart,
  addManagerSuccess,
  addManagerFailure,

  updateManagerStart,
  updateManagerSuccess,
  updateManagerFailure,

  toggleManagerStatusStart,
  toggleManagerStatusSuccess,
  toggleManagerStatusFailure,

  deleteManagerStart,
  deleteManagerSuccess,
  deleteManagerFailure,
} = managerSlice.actions;

export default managerSlice.reducer;
