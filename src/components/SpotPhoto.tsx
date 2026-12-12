import React, { useEffect, useState } from 'react';
import { Spot } from '../types/travel';
import { cachedPhoto, fetchSpotPhoto, PlacePhoto } from '../utils/placePhoto';

interface Props {
  spot: Spot;
  size: 'wide' | 'thumb';
}

export const SpotPhoto: React.FC<Props> = ({ spot, size }) => {
  const [photo, setPhoto] = useState<PlacePhoto | null>(() => cachedPhoto(spot));

  useEffect(() => {
    let alive = true;
    if (!photo) fetchSpotPhoto(spot).then((p) => alive && p && setPhoto(p));
    return () => {
      alive = false;
    };
  }, [spot.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`spot-photo ${size}${photo ? '' : ' empty'}`}>
      {photo ? (
        <>
          <img src={photo.url} alt={`${spot.name}の写真`} loading="lazy" />
          {size === 'wide' && (
            <small>写真：Google マップ{photo.credit ? `／${photo.credit}` : ''}</small>
          )}
        </>
      ) : (
        <span aria-hidden="true">{spot.name.slice(0, 1)}</span>
      )}
    </div>
  );
};
