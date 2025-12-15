function handleMusicUpload(event) {
  const fileInput = event.target;
  const musicPlayer = document.getElementById('musicPlayer');

  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0];
    const fileURL = URL.createObjectURL(file);

    musicPlayer.src = fileURL;
    musicPlayer.style.display = 'block';
    musicPlayer.play();
  }
}
