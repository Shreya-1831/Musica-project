# Tamil Dataset content as a multiline string
tamil_data = """lyrics,label
வானம் காணும் நேரம் இது,happy
கண்ணீரில் நான் மூழ்கினேன்,sad
பசுமை நிலம் அமைதியாக உள்ளது,neutral
நீயும் நானும் பயணம் செய்கிறோம்,happy
நெஞ்சம் வலிக்குது மறந்தேனோ,sad
மழை பெய்யுது, சுகமான தோழமை,neutral
காதல் எனும் கனவில் வாழ்கிறேன்,happy
துன்பம் கூட நண்பனாகிவிட்டது,sad
காற்றின் இசை அமைதியாய் ஒலிக்குது,neutral
என் ஆசைகள் எல்லாம் உன்னிலே,happy
நினைவுகள் எனை சோர்வாக செய்கின்றன,sad
சில நேரம் அமைதி சொல்லாத வார்த்தை,neutral
உன் சிரிப்பில் என் வாழ்வு ஒளிர்கிறது,happy
உன் பிரிவில் என் உயிர் சோர்கிறது,sad
சூரியன் உதிக்கிற தருணம்,neutral
"""

with open("tamil_dataset.csv", "w", encoding="utf-8") as f:
    f.write(tamil_data)


# Hindi Dataset content as a multiline string
hindi_data = """lyrics,label
तेरे बिना ज़िंदगी से कोई शिकवा नहीं,sad
खुशियों भरा ये पल संजो लूं,happy
सड़कें खाली हैं, दिल भी शांत है,neutral
चाँदनी रात में तेरा साथ चाहिए,happy
तेरे जाने के बाद सब सूना लगने लगा,sad
बंद कमरे में चल रही हवा की सरसराहट,neutral
तू मुस्कुरा दे तो हर सुबह खास लगे,happy
आँखों में आंसू, दिल में दर्द,sad
बारिश की बूँदें खिड़की पर दस्तक दे रही हैं,neutral
तेरी हँसी मेरी सबसे प्यारी धुन है,happy
हर बात में अब तेरा ज़िक्र आता है,sad
खामोशी में भी एक सुकून है,neutral
तेरे साथ हर मोड़ आसान लगता है,happy
यादें तड़पाती हैं हर रात,sad
हवा धीरे-धीरे गुनगुना रही है,neutral
"""

with open("hindi_dataset.csv", "w", encoding="utf-8") as f:
    f.write(hindi_data)
