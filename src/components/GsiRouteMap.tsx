import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { GENRES, KYOTO_STATION } from '../data/spots';
import { Spot } from '../types/travel';

interface Props {
  spots: Spot[];
}

export const GsiRouteMap: React.FC<Props> = ({ spots }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current);
    mapRef.current = map;

    L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', {
      attribution:
        '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>',
      maxZoom: 18,
    }).addTo(map);

    const points = [
      { lat: KYOTO_STATION.lat, lng: KYOTO_STATION.lng },
      ...spots.map((s) => ({ lat: s.lat, lng: s.lng })),
      { lat: KYOTO_STATION.lat, lng: KYOTO_STATION.lng },
    ];
    const latlngs: L.LatLngExpression[] = points.map((p) => [p.lat, p.lng]);

    L.polyline(latlngs, {
      color: '#C4361D',
      weight: 3.5,
      opacity: 0.85,
      dashArray: '7, 6',
    }).addTo(map);

    const stIcon = L.divIcon({
      className: 'custom-pin',
      html: '<div style="background:#1C2420;color:#FAF6EA;padding:3px 8px;border-radius:3px;font-size:11px;font-weight:700;white-space:nowrap;border:1.5px solid #FAF6EA;box-shadow:0 2px 6px rgba(0,0,0,.45)">京都駅</div>',
      iconSize: [54, 24],
      iconAnchor: [27, 12],
    });
    L.marker([KYOTO_STATION.lat, KYOTO_STATION.lng], { icon: stIcon })
      .addTo(map)
      .bindPopup('<b>京都駅</b><br>旅の出発・到着地点');

    spots.forEach((s, idx) => {
      const spotIcon = L.divIcon({
        className: 'custom-pin',
        html: `<div style="background:#C4361D;color:#fff;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;border:2px solid #FAF6EA;box-shadow:0 2px 6px rgba(0,0,0,.45)">${idx + 1}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      L.marker([s.lat, s.lng], { icon: spotIcon })
        .addTo(map)
        .bindPopup(
          `<b>${idx + 1}. ${s.name}</b><br>${GENRES[s.genre]}（${s.exitInfo}）<br><small>${s.catchcopy}</small>`
        );
    });

    map.fitBounds(L.latLngBounds(latlngs), { padding: [36, 36] });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [spots]);

  return <div id="gsi-map" ref={containerRef} />;
};
