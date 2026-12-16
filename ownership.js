// Fuel consumption adds in gallons, so weight gallons per mile, not MPG.
function planOwnership({annualMiles,cityShare,gasPrice,serviceRate,reserve,years}, city, highway) {
  const fraction = cityShare / 100;
  const gallons = annualMiles * (fraction / city + (1 - fraction) / highway);
  const fuel = gallons * gasPrice;
  const service = annualMiles * serviceRate / 100;
  const repairs = reserve * 12;
  const annual = fuel + service + repairs;
  return {fuel, service, repairs, annual, monthly:annual/12, total:annual*years, miles:annualMiles*years};
}

if (typeof module !== "undefined") module.exports = {planOwnership};
