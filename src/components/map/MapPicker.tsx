// "use client";

// import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
// import { LatLngExpression, LatLng, Icon } from "leaflet";
// import { useState, useEffect } from "react";

// // แก้ไขปัญหา Icon ของ Marker ไม่แสดง
// // (เป็นปัญหาปกติของ react-leaflet กับ bundler สมัยใหม่)
// import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
// import markerIcon from 'leaflet/dist/images/marker-icon.png';
// import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// const icon = new Icon({
//     iconUrl: markerIcon.src,
//     iconRetinaUrl: markerIcon2x.src,
//     shadowUrl: markerShadow.src,
//     iconSize: [25, 41],
//     iconAnchor: [12, 41],
//     popupAnchor: [1, -34],
//     tooltipAnchor: [16, -28],
//     shadowSize: [41, 41]
// });


// // Component ย่อยสำหรับจัดการ Event การคลิกบนแผนที่
// function MapClickHandler({ onPositionChange }: { onPositionChange: (position: LatLng) => void }) {
//     const map = useMapEvents({
//         click(e) {
//             onPositionChange(e.latlng);
//             map.flyTo(e.latlng, map.getZoom());
//         },
//     });
//     return null;
// }

// interface MapPickerProps {
//     onPositionChange: (position: { lat: number, lng: number }) => void;
// }

// export default function MapPicker({ onPositionChange }: MapPickerProps) {
//     const defaultPosition: LatLngExpression = [13.7563, 100.5018]; // Default to Bangkok
//     const [markerPosition, setMarkerPosition] = useState<LatLng | null>(null);

//     const handlePositionChange = (position: LatLng) => {
//         setMarkerPosition(position);
//         onPositionChange({ lat: position.lat, lng: position.lng });
//     };

//     return (
//         <div className="h-64 w-full z-0">
//             <MapContainer
//                 center={defaultPosition}
//                 zoom={13}
//                 style={{ height: "100%", width: "100%" }}
//             >
//                 <TileLayer
//                     attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
//                     url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//                 />
//                 <MapClickHandler onPositionChange={handlePositionChange} />
//                 {markerPosition && <Marker position={markerPosition} icon={icon} />}
//             </MapContainer>
//         </div>
//     );
// }

"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L, { LatLng } from "leaflet";
import { useState } from "react";

// 📌 import icon asset
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// ✅ override default icon ของ Leaflet ให้ใช้รูปที่ import มา
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon.src,
  iconRetinaUrl: markerIcon2x.src,
  shadowUrl: markerShadow.src,
});

function MapClickHandler({ onPositionChange }: { onPositionChange: (pos: { lat: number; lng: number }) => void }) {
  const map = useMapEvents({
    click(e) {
      const pos = { lat: e.latlng.lat, lng: e.latlng.lng };
      onPositionChange(pos);
      map.flyTo(e.latlng, map.getZoom());
    },
  });
  return null;
}

interface MapPickerProps {
  onPositionChange: (position: { lat: number; lng: number }) => void;
}

export default function MapPicker({ onPositionChange }: MapPickerProps) {
  const defaultPosition = { lat: 13.7563, lng: 100.5018 }; // Bangkok
  const [markerPosition, setMarkerPosition] = useState<{ lat: number; lng: number } | null>(null);

  const handlePositionChange = (pos: { lat: number; lng: number }) => {
    setMarkerPosition(pos);
    onPositionChange(pos);
  };

  return (
    <div className="h-64 w-full relative z-0">
      <MapContainer center={defaultPosition} zoom={13} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onPositionChange={handlePositionChange} />
        {markerPosition && <Marker position={markerPosition} />}
      </MapContainer>
    </div>
  );
}
