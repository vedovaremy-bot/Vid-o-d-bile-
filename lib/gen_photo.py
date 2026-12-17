# Génère des images photoréalistes (RealVisXL V4 Lightning, licence openrail++) : python3 lib/gen_photo.py jobs.json
# jobs.json = [{"prompt": "...", "seed": 7, "steps": 6, "w": 768, "h": 1344, "out": "x.png"}]. ~2 min/image sur CPU (bfloat16).
# 1re fois : HF_HUB_DISABLE_XET=1 (le proxy bloque cas-server.xethub) ; ensuite HF_HUB_OFFLINE=1.
import torch, sys, time, json
from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
torch.set_num_threads(4)
pipe = StableDiffusionXLPipeline.from_pretrained('SG161222/RealVisXL_V4.0_Lightning', torch_dtype=torch.bfloat16, variant='fp16', cache_dir='/home/user/models/hf')
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True, algorithm_type='sde-dpmsolver++')
pipe.enable_attention_slicing(); pipe.vae.enable_tiling()
jobs = json.load(open(sys.argv[1]))
NEG = 'cartoon, 3d render, cgi, anime, illustration, deformed, blurry face, bad eyes, extra fingers, text, watermark, logo'
for j in jobs:
    t = time.time(); g = torch.Generator().manual_seed(j.get('seed', 1))
    im = pipe(j['prompt'], negative_prompt=NEG, num_inference_steps=j.get('steps', 5), guidance_scale=1.5, width=j.get('w', 768), height=j.get('h', 1344), generator=g).images[0]
    im.save(j['out']); print(j['out'], round(time.time() - t), 's', flush=True)
