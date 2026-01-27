import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './LocationMapPicker.css';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 
    ? `${import.meta.env.VITE_API_BASE_URL}/api/user/locations` 
    : '/api/user/locations';

// Leafletのデフォルトアイコンを修正
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition }) {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });

    return position === null ? null : <Marker position={position} />;
}

// マップの初期化とリサイズを処理するコンポーネント
function MapInitializer({ mapRef, position }) {
    const map = useMap();
    
    useEffect(() => {
        mapRef.current = map;
        // マップサイズを複数回再計算して確実に表示
        const timeouts = [50, 100, 200, 500];
        timeouts.forEach(delay => {
            setTimeout(() => {
                map.invalidateSize();
            }, delay);
        });
        
        return () => {
            timeouts.forEach(delay => clearTimeout(delay));
        };
    }, [map, mapRef]);

    useEffect(() => {
        if (position && map) {
            map.setView(position, map.getZoom());
        }
    }, [position, map]);

    return null;
}

const LocationMapPicker = ({ onLocationSelect, onClose }) => {
    const [position, setPosition] = useState(null);
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const mapRef = useRef(null);

    // 初期位置を東京駅に設定
    const defaultCenter = { lat: 35.6812, lng: 139.7671 };

    useEffect(() => {
        // ユーザーの現在地を取得
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const userPos = {
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude
                    };
                    setPosition(userPos);
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    // エラーの場合は東京駅を使用
                }
            );
        }
    }, []);

    // 位置が決まったら住所を取得
    useEffect(() => {
        if (!position) return;

        const fetchAddress = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`${API_BASE_URL}/reverse`, {
                    params: {
                        lat: position.lat,
                        lon: position.lng
                    }
                });
                if (response.data && response.data.displayName) {
                    setAddress(response.data.displayName);
                }
            } catch (error) {
                console.error('逆ジオコーディングエラー:', error);
                setAddress(null);
            } finally {
                setLoading(false);
            }
        };

        fetchAddress();
    }, [position]);

    const handleConfirm = () => {
        if (position) {
            onLocationSelect({
                lat: position.lat,
                lon: position.lng,
                address: address // coordinates-like string instead of null if it failed
            });
        }
    };
const modalContent = (
        <div className="map-picker-overlay" onClick={(e) => e.stopPropagation()}>
            <div className="map-picker-container" onClick={(e) => e.stopPropagation()}>
                <div className="map-picker-header">
                    <h3>地図から地点を選択</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>
                <div className="map-picker-instructions">
                    地図をクリックして地点を選択してください
                </div>
                <div className="map-container">
                    <MapContainer
                        key="location-map"
                        center={position || defaultCenter}
                        zoom={13}
                        style={{ height: '100%', width: '100%' }}
                        scrollWheelZoom={true}
                    >
                        <MapInitializer mapRef={mapRef} position={position} />
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <LocationMarker position={position} setPosition={setPosition} />
                    </MapContainer>
                </div>
                {position && (
                    <div className="map-picker-info">
                        <p>
                            {loading ? (
                                '住所を取得中...'
                            ) : address ? (
                                <>住所: {address}</>
                            ) : (
                                <>選択した位置: {position.lat.toFixed(6)}, {position.lng.toFixed(6)}</>
                            )}
                        </p>
                    </div>
                )}
                <div className="map-picker-actions">
                    <button 
                        className="btn-cancel" 
                        onClick={onClose}
                    >
                        キャンセル
                    </button>
                    <button 
                        className="btn-confirm" 
                        onClick={handleConfirm}
                        disabled={!position || loading}
                    >
                        {loading ? '取得中...' : 'この地点を選択'}
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default LocationMapPicker;
