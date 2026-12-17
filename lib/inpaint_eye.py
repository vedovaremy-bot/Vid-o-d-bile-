# Ferme un œil sur une photo (clin d'œil) par inpainting : jobs = [{"src","eye":[x,y,rx,ry],"prompt","seeds","out"}]
import torch, sys, json
from PIL import Image, ImageDraw, ImageFilter
from diffusers import StableDiffusionXLPipeline, StableDiffusionXLInpaintPipeline, DPMSolverMultistepScheduler
torch.set_num_threads(4)
base = StableDiffusionXLPipeline.from_pretrained('SG161222/RealVisXL_V4.0_Lightning', torch_dtype=torch.bfloat16, variant='fp16', cache_dir='/home/user/models/hf')
pipe = StableDiffusionXLInpaintPipeline(**base.components)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True)
for j in json.load(open(sys.argv[1])):
    im = Image.open(j['src']).convert('RGB'); m = Image.new('L', im.size, 0); d = ImageDraw.Draw(m)
    x, y, rx, ry = j['eye']; d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=255); m = m.filter(ImageFilter.GaussianBlur(6))
    for s in j.get('seeds', [1]):
        out = pipe(j['prompt'], negative_prompt='open eye, iris, pupil, deformed', image=im, mask_image=m, strength=j.get('strength', .85), num_inference_steps=10, guidance_scale=2, generator=torch.Generator().manual_seed(s), width=im.width, height=im.height).images[0]
        out = Image.composite(out, im, m); out.save(j['out'].replace('.png', f'_{s}.png')); print(j['out'], s, flush=True)
