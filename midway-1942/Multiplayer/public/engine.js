"use strict";

const Midway = typeof module !== "undefined" ? require("../simulation.cjs").engine : createMidwayEngine({
  flightOperations: EskivoskiFlightOperations,
  configuration: MidwayUnitConfiguration
});

if (typeof module !== "undefined") module.exports = Midway;
