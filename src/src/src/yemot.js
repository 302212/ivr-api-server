 
export async function uploadAudio(buffer, fileName) {
  const token = process.env.YEMOT_TOKEN;

  if (!token) {
    throw new Error("YEMOT_TOKEN is missing");
  }

  const form = new FormData();

  form.append("token", token);
  form.append(
    "path",
    `ivr2:/AI/${fileName}`
  );
  form.append("convertAudio", "1");

  form.append(
    "file",
    new Blob([buffer], { type: "audio/wav" }),
    fileName
  );

  const response = await fetch(
    "https://www.call2all.co.il/ym/api/UploadFile",
    {
      method: "POST",
      body: form
    }
  );

  if (!response.ok) {
    throw new Error(
      `Yemot upload failed: ${response.status}`
    );
  }

  const result = await response.json();

  if (result.responseStatus !== "OK") {
    throw new Error(
      result.message || "Yemot rejected audio upload"
    );
  }

  return `/AI/${fileName.replace(/\.wav$/i, "")}`;
}
