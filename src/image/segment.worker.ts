// Runs in a worker so the page stays smooth. The model downloads on first use only.
import { AutoModel, AutoProcessor, RawImage } from '@huggingface/transformers'

// Note: RMBG-1.4 is free for non-commercial use only. Swap this id for another model if you need more.
const MODEL = 'briaai/RMBG-1.4'
let loaded: Promise<
  [
    Awaited<ReturnType<typeof AutoModel.from_pretrained>>,
    Awaited<ReturnType<typeof AutoProcessor.from_pretrained>>,
  ]
> | null = null

const load = () =>
  (loaded ??= Promise.all([
    AutoModel.from_pretrained(MODEL, { config: { model_type: 'custom' } as never, dtype: 'q8' }),
    AutoProcessor.from_pretrained(MODEL, {
      config: {
        do_normalize: true,
        do_pad: false,
        do_rescale: true,
        do_resize: true,
        image_mean: [0.5, 0.5, 0.5],
        image_std: [1, 1, 1],
        feature_extractor_type: 'ImageFeatureExtractor',
        resample: 2,
        rescale_factor: 1 / 255,
        size: { width: 1024, height: 1024 },
      } as never,
    }),
  ]))

self.onmessage = async (e: MessageEvent<Blob>) => {
  try {
    const [model, processor] = await load()
    const image = await RawImage.fromBlob(e.data)
    const { pixel_values } = await processor(image)
    const { output } = await model({ input: pixel_values })
    const mask = await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(
      image.width,
      image.height,
    )
    const alpha = new Uint8Array(mask.data)
    ;(self as unknown as Worker).postMessage({ w: image.width, h: image.height, alpha }, [
      alpha.buffer,
    ])
  } catch (err) {
    ;(self as unknown as Worker).postMessage({ error: (err as Error).message })
  }
}
