import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { toKhmerNumber } from "../data/i18n";
import { distanceBetween, fetchRoute, followRoute } from "../utils/route";
import { prefersReducedMotion } from "../utils/motion";
import gsap from "gsap";

const ARRIVED = 80; // m from the house
const OFF_ROUTE = 150; // m from the road before looking for a new route
const ROUTE_PAUSE = 20000; // ms between two route requests

const HEART = "M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.4A5 5 0 0 1 22 8c0 4-3 7.5-10 13Z";
const HOUSE_ICON = `<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M24 58C24 58 4 37 4 23a20 20 0 0 1 40 0C44 37 24 58 24 58Z" fill="#7d171a" stroke="#ffe59a" stroke-width="2.5"/><path transform="translate(10 10) scale(1.17)" d="${HEART}" fill="#ffe59a"/></svg>`;

function formatLeft({ left, seconds }, t, lang) {
  const num = (n) => (lang === "km" ? toKhmerNumber(n) : String(n));
  const distance =
    left < 1000
      ? `${num(Math.max(10, Math.round(left / 10) * 10))} ${t.unitM}`
      : `${num((left / 1000).toFixed(left < 100000 ? 1 : 0))} ${t.unitKm}`;
  if (seconds == null) return { distance };
  const minutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(minutes / 60);
  const time = [hours && `${num(hours)} ${t.unitHour}`, (minutes % 60 || !hours) && `${num(minutes % 60)} ${t.unitMin}`];
  return { distance, time: time.filter(Boolean).join(" ") };
}

/** Follows the guest's GPS position and draws the road from there to the house. */
export default function LiveRoute({ venue, t, lang }) {
  const mapRef = useRef(null);
  const apiRef = useRef(null);
  const [status, setStatus] = useState(() => (navigator.geolocation ? "finding" : "unavailable")); // finding | live | arrived | denied | unavailable
  const [trip, setTrip] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const house = [venue.lat, venue.lng];
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const isStill = prefersReducedMotion();
    const map = L.map(mapRef.current, {
      center: house,
      zoom: 15,
      scrollWheelZoom: false, // the page keeps scrolling when the pointer is over the map
      dragging: !isTouch, // on phones one finger scrolls the page and two fingers zoom
      zoomAnimation: !isStill,
      zoomControl: false
    });
    L.control.zoom({ position: "topright" }).addTo(map);
    map.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);
    L.marker(house, {
      icon: L.divIcon({ className: "live-house", html: HOUSE_ICON, iconSize: [44, 55], iconAnchor: [22, 54] }),
      interactive: false,
      keyboard: false
    }).addTo(map);

    const casing = L.polyline([], { color: "#7d171a", weight: 9, opacity: 0.9, interactive: false }).addTo(map);
    const line = L.polyline([], { color: "#ffd968", weight: 4, className: "live-line", interactive: false }).addTo(map);

    let me = null;
    let accuracy = null;
    let position = null;
    let route = null;
    let askedAt = -Infinity;
    let askedFrom = null;
    let hasArrived = false;
    let following = false;
    const shown = { lat: 0, lng: 0 };
    const abort = new AbortController();

    const draw = (path, isRoad) => {
      casing.setLatLngs(path);
      line.setLatLngs(path);
      casing.setStyle({ opacity: isRoad ? 0.9 : 0 });
      line.setStyle({ color: isRoad ? "#ffd968" : "#9b231f" });
    };
    const showAll = () =>
      map.fitBounds(L.latLngBounds([position ?? house, house, ...(route?.path ?? [])]), {
        paddingTopLeft: [40, 70],
        paddingBottomRight: [40, 110],
        maxZoom: 17,
        animate: !isStill
      });
    const setFollowing = (value) => {
      following = value;
      setIsFollowing(value);
      if (!position) return;
      if (value) map.setView(position, Math.max(map.getZoom(), 16), { animate: !isStill });
      else showAll();
    };
    apiRef.current = { toggleFollow: () => setFollowing(!following) };
    map.on("dragstart", () => {
      following = false;
      setIsFollowing(false);
    });

    const update = () => {
      const straight = distanceBetween(position, house);
      if (straight < ARRIVED) {
        draw([], true);
        setStatus("arrived");
        if (!hasArrived) {
          const box = mapRef.current.getBoundingClientRect();
          const detail = { x: box.left + box.width / 2, y: box.top + box.height / 2, amount: 40 };
          window.dispatchEvent(new CustomEvent("petals:burst", { detail }));
        }
        hasArrived = true;
        return;
      }
      setStatus("live");
      if (!route) {
        draw([position, house], false);
        setTrip({ left: straight });
        return;
      }
      const { ahead, left } = followRoute(route.path, position);
      draw([position, ...ahead], true);
      setTrip({ left, seconds: route.duration * Math.min(1, left / route.distance) });
    };

    const findRoute = async () => {
      askedAt = performance.now();
      askedFrom = position;
      const isFirst = !route;
      try {
        route = await fetchRoute(position, house, abort.signal);
        if (abort.signal.aborted) return;
        update();
        if (isFirst && !following) showAll();
      } catch {
        // No road or no signal: the straight line stays, and a later position tries again
      }
    };

    const moveTo = (next) => {
      if (!me) {
        Object.assign(shown, { lat: next[0], lng: next[1] });
        accuracy = L.circle(next, { radius: 0, stroke: false, fillColor: "#2f6fed", fillOpacity: 0.12, interactive: false }).addTo(map);
        me = L.marker(next, {
          icon: L.divIcon({ className: "live-me", html: "<i></i><b></b>", iconSize: [22, 22] }),
          interactive: false,
          keyboard: false,
          zIndexOffset: 1000
        }).addTo(map);
        return;
      }
      // Glide between two GPS readings instead of jumping
      gsap.to(shown, {
        lat: next[0],
        lng: next[1],
        duration: isStill ? 0 : 1,
        ease: "power1.inOut",
        overwrite: true,
        onUpdate: () => {
          me.setLatLng(shown);
          accuracy.setLatLng(shown);
        }
      });
    };

    const handlePosition = ({ coords }) => {
      const isFirst = !position;
      position = [coords.latitude, coords.longitude];
      moveTo(position);
      accuracy.setRadius(Math.min(coords.accuracy, 2000));
      const isOff = !route || followRoute(route.path, position).off > Math.max(OFF_ROUTE, coords.accuracy * 1.5);
      update();
      if (isFirst) showAll();
      else if (following) map.panTo(position, { animate: !isStill, duration: 1 });
      const waited = performance.now() - askedAt;
      const hasMoved = !askedFrom || distanceBetween(askedFrom, position) > 100;
      if (!hasArrived && isOff && waited > ROUTE_PAUSE && (hasMoved || (!route && waited > 3 * ROUTE_PAUSE))) findRoute();
    };
    const handleError = (error) => {
      if (error.code === error.PERMISSION_DENIED) setStatus("denied");
      else if (!position) setStatus("unavailable"); // it keeps trying, and recovers by itself
    };

    let watchId = null;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(handlePosition, handleError, {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 20000
      });
    }

    return () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      abort.abort();
      gsap.killTweensOf(shown);
      map.remove();
    };
  }, [venue.lat, venue.lng]);

  const left = trip && formatLeft(trip, t, lang);
  const message = {
    finding: t.trackFinding,
    denied: t.trackDenied,
    unavailable: t.trackUnavailable,
    arrived: t.trackArrived
  }[status];

  return (
    <div className="live">
      <div ref={mapRef} className="live__map" />
      {status === "live" && (
        <button
          type="button"
          className="live__view"
          aria-pressed={isFollowing}
          onClick={() => apiRef.current?.toggleFollow()}
        >
          {isFollowing ? t.trackWhole : t.trackFollow}
        </button>
      )}
      <div className="live__bar">
        <div className="live__text" role={status === "live" ? undefined : "status"}>
          {message ?? (
            <>
              <strong>{left.distance}</strong>
              <span>{left.time ? `${t.trackAbout} ${left.time}` : t.trackStraight}</span>
            </>
          )}
        </div>
        {status !== "arrived" && (
          <a
            className="live__go"
            href={`https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}&travelmode=driving&dir_action=navigate`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.trackGo}
          </a>
        )}
      </div>
    </div>
  );
}
