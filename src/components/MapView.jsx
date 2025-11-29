import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function MapView({ lat, lon }) {
  if (!lat || !lon) return null;

  return (
    <div className="h-96 w-full mb-6">
      <MapContainer center={[lat, lon]} zoom={8} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={[lat, lon]}>
          <Popup>Selected Location</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
