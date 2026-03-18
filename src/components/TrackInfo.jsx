import styles from './TrackInfo.module.css';

export function TrackInfo({ track, showAlbumName }) {
  if (!track) return null;

  const title = track.name ?? 'Unknown Title';
  const artists = track.artists?.map((a) => a.name).join(', ') ?? 'Unknown Artist';
  const album = track.album?.name ?? '';

  return (
    <div className={styles.wrapper}>
      <p className={styles.title} title={title}>{title}</p>
      <p className={styles.artist} title={artists}>{artists}</p>
      {showAlbumName && album && (
        <p className={styles.album} title={album}>{album}</p>
      )}
    </div>
  );
}
