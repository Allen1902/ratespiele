import sherpa_onnx,glob
D=glob.glob('/tmp/tts/sherpa-onnx-supertonic*')[0]+'/'
def lade(n=2):
    S=sherpa_onnx
    return S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=S.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=n)))
def sprich(t,text,sid,speed=.9,steps=12):
    g=sherpa_onnx.GenerationConfig();g.sid=sid;g.num_steps=steps;g.speed=speed;g.extra['lang']='de';return t.generate(text,g)
