const METRES_PER_DEGREE = 111320;

/** Straight-line distance in metres between two [lat, lng] points */
export function distanceBetween([lat1, lng1], [lat2, lng2]) {
  const rad = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Driving route by road. Throws when there is none, e.g. for a guest overseas. */
export async function fetchRoute([lat, lng], [toLat, toLng], signal) {
  const res = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${lng},${lat};${toLng},${toLat}?overview=full&geometries=geojson`,
    { signal }
  );
  if (!res.ok) throw new Error(`Routing failed: ${res.status}`);
  const { routes } = await res.json();
  const route = routes?.[0];
  if (!route || route.geometry.coordinates.length < 2) throw new Error("No route");
  return {
    path: route.geometry.coordinates.map(([x, y]) => [y, x]),
    distance: route.distance,
    duration: route.duration
  };
}

/** Where a position falls on the route: how far off it is, and the part still ahead */
export function followRoute(path, position) {
  const kx = METRES_PER_DEGREE * Math.cos((position[0] * Math.PI) / 180);
  let best = { off: Infinity, index: 0, point: path[0] };
  for (let i = 0; i < path.length - 1; i++) {
    const ax = (path[i][1] - position[1]) * kx;
    const ay = (path[i][0] - position[0]) * METRES_PER_DEGREE;
    const dx = (path[i + 1][1] - path[i][1]) * kx;
    const dy = (path[i + 1][0] - path[i][0]) * METRES_PER_DEGREE;
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)));
    const off = Math.hypot(ax + dx * t, ay + dy * t);
    if (off < best.off) {
      best = {
        off,
        index: i,
        point: [
          path[i][0] + (path[i + 1][0] - path[i][0]) * t,
          path[i][1] + (path[i + 1][1] - path[i][1]) * t
        ]
      };
    }
  }
  const ahead = [best.point, ...path.slice(best.index + 1)];
  let left = 0;
  for (let i = 1; i < ahead.length; i++) left += distanceBetween(ahead[i - 1], ahead[i]);
  return { off: best.off, ahead, left };
}
