/** Side stories, shops, companions and the Choir. */
export const SIDE = `
== goat_start
hob: You haven’t seen a goat anywhere, have you? She’s white, she’s got a superior sort of expression, and she answers to Duchess when she feels like it.
hob: She’s been gone two days now. I’m not worried about her. I’ve just been standing in the yard since Monday, that’s all.
* “I’ll find her.” :: mercy 3 ; start goat ; next goat 1 -> goat_go
* “What’s it worth to you?” :: ambition 2 ; start goat ; next goat 1 -> goat_pay
* “It’s only a goat, Hob.” :: mercy -2 -> goat_no
== goat_pay
hob: I’ve got seventy crowns and some stew, and that really is everything I own. The stew’s quite recent.
-> goat_go
== goat_go
hob: She likes the west meadow, out past the shields. If you see a goat looking at you as if you owe her money, that’s her.
-> end
== goat_no
hob: You’d think so, wouldn’t you? But she’s really not.
-> end

== goat_found
The goat is lying in the long grass with her chin on a Hollow’s knee. The Hollow is stroking her ears, and it’s been doing it for so long that it has worn a small bald patch.
It looks up at you. The light in its chest is very dim, and it doesn’t reach for the sword lying beside it.
gentle: …good… goat.
[if flag.mantle] ithe: This is not in any of my books. They do not do this. They do not *like* things.
[if flag.mantle] dray: It’s still one of them. It’ll turn sooner or later. They always do.
* Sit down with them for a while, and leave them be. :: mercy 5 ; truth 1 ; flag goatEnd left ; next goat 2 -> goat_sit
* “She has to go home now, friend.” Hold out your hand for the rope. :: mercy 3 ; order 3 ; flag goatEnd home ; next goat 2 -> goat_rope
* Kill the Hollow, as quickly as you can. :: mercy -5 ; order 2 ; voice dray 3 ; flag goatEnd home ; flag gentleDead ; next goat 2 -> goat_kill
* “What’s your name?” :: truth 5 -> goat_name
== goat_name
It takes so long to answer that you think it must have stopped.
gentle: …Emmet. I… had goats.
* Leave them together. :: mercy 5 ; flag goatEnd left ; flag emmet ; next goat 2 -> goat_sit
* “She has to go home, Emmet.” :: mercy 3 ; order 3 ; flag goatEnd home ; flag emmet ; next goat 2 -> goat_rope
== goat_sit
You stay with them until the shadows have moved round. Duchess puts up with you.
-> end
== goat_rope
It looks at the rope, and then at the goat. Then it puts the rope in your hand and closes your fingers around it, carefully, as if somebody once showed it how that was done.
-> end
== goat_kill
It never puts its hands up. The goat screams. You hadn’t known that goats could do that.
-> end
== goat_end
hob: Well? You can tell me straight. I’ve had two days to get ready for it.
? flag.goatEnd=home -> goat_end_h
* Tell him the truth: she’s found somebody else. :: truth 5 -> goat_t
* “It was wolves. It would have been very quick.” :: truth -5 ; mercy -1 -> goat_l
== goat_t
hob: You’re telling me a Hollow’s got my goat, and it’s being *gentle* with her?
[if flag.emmet] you: His name’s Emmet. He told me he used to keep goats.
[if flag.emmet] hob: Emmet Rudd, from the mill? But we buried Emmet. I was one of the ones who carried him.
He wipes his nose along the whole length of his sleeve.
hob: I’ll take some turnips out to them. She likes the tops, and somebody ought to let him know that.
@finish goat
-> end
== goat_l
hob: Ah. Well, that’s goats for you, isn’t it? They never did have any sense.
He pays you everything he promised, and then he goes indoors, and he doesn’t put the light on.
@finish goat
-> end
== goat_end_h
hob: There she is! There’s my horrible girl! Did you have a lovely adventure? Did you bite anybody?
[if flag.gentleDead] Duchess won’t come anywhere near you. Hob notices, but he’s too happy to ask you about it.
@finish goat
-> end

== cough_start
maeve: Don’t look at me like that. It’s only a cough.
It’s quite a while before she can say anything else.
* “Is there anything that helps?” :: mercy 3 -> cough_help
* “Then I suppose it can wait.” -> end
== cough_help
maeve: Redthread herb, if you put it in tea. It tastes like a churchyard. It grows where people were buried in a hurry, so round here we’ve got more than we could ever use.
@start cough
-> end
== cough_end
maeve: Five whole sprigs? You went all the way out there for… Oh, sit down, will you, you’re dripping on the mat.
* Hand them over, and make the tea yourself. :: mercy 4 ; take herb 5 -> cough_done
* “Tell me about the bearer your mother knew.” :: truth 4 ; take herb 5 -> cough_story
== cough_story
maeve: He used to drink his tea with his gloves on. He told her that if he took them off, he’d start wanting things. Mother took it for a joke, and she was still puzzling over it when she died.
ithe: He was not joking.
-> cough_done
== cough_done
maeve: I want you to have this. Three generations of Tarrow women have kept order in this village with that ladle. I never had a daughter, and you’re the nearest thing I got to one, or a son, or whatever it is you’re turning into.
@finish cough
-> end

== widow_start
anselm: I’ve seen you going about after dark, and I wondered whether you’d carry something for me.
anselm: It’s a letter for my husband. He’s supposed to be in the churchyard, under a very nice stone, but he isn’t. I was there when they carried the box, and I could hear it rolling about. It was turnips.
anselm: There’s a grave with no name on it, out west along the hedge. I think that one’s his, and I think he might come out to you once it’s dark.
* Take the letter. :: mercy 3 ; start widow ; next widow 1 -> widow_go
* “What does it say?” :: truth 3 ; start widow ; next widow 1 -> widow_say
* “It’s better to leave the dead alone.” :: mercy -1 ; ambition -2 -> end
== widow_say
anselm: It says “I know.” I didn’t put down what I know. I thought it would be fairer to let him wonder.
-> widow_go
== widow_go
anselm: You’ll have to wait until it’s night. You can always rest at a waystone, if you can’t bear standing about.
-> end
== ghost_day
There’s a low mound in the long grass, and a jam jar with a dead daisy in it. Nobody comes. It’s a perfectly ordinary afternoon.
* Wait here until it gets dark. :: time 0.9 ; flag ghostWait -> end
* Come back later. -> end
== ghost
He comes up out of the hedge as if he’d been leaning on the other side of it. He looks about thirty, and he’s the colour of breath on a cold day.
The letter unfolds by itself. He reads it three times, although it’s only two words long.
[if flag.mantle] maelis: Oh, that poor woman. She did it in two words. I couldn’t have done it better in forty pages.
He points to himself, and then along the road, away from the village, and he mimes a man running. Then he holds up two fingers. There was somebody with him.
* Nod. You’ll tell her that he left with someone else. :: truth 6 ; flag widowEnd truth ; next widow 2 -> ghost_a
* Shake your head. You’ll tell her that he died trying to get home. :: truth -6 ; mercy 4 ; flag widowEnd lie ; next widow 2 -> ghost_b
* Hand him a pencil, so he can tell her himself. :: truth 3 ; mercy 3 ; ambition -2 ; flag widowEnd wrote ; next widow 2 -> ghost_c
== ghost_a
He closes his eyes. You haven’t forgiven him, and he doesn’t seem to expect it, but he looks relieved that somebody finally has the story right.
-> end
== ghost_b
He looks at you with so much hope that it’s hard to stay standing there.
-> end
== ghost_c
It takes him nearly until dawn, because his hand keeps going through the pencil. When he’s done, he gives you back the same sheet of paper, folded smaller.
-> end
== widow_end
anselm: You saw him, didn’t you? I can tell. It’s all over your face.
? flag.widowEnd=truth -> widow_t
? flag.widowEnd=lie -> widow_l
She reads what he wrote on the back, and then she reads it again. She never does tell you what it said.
anselm: He’s spelled my name right. He never once managed that when he was alive.
@finish widow
-> end
== widow_t
anselm: Who was it? No, don’t tell me. It was Lotte. It was always going to be Lotte.
She laughs so hard that she has to hold on to the door frame.
anselm: I’ve been wearing black for eleven years over a man who *moved house*. Do you know what I’m going to do now? I’m going to have a bath, and I’m going to put on something yellow.
@finish widow
-> end
== widow_l
anselm: So he was on his way home. He was coming home to me.
She looks at you for a long moment. You realise that she knows, and that she’s decided to take it as a present anyway.
anselm: Thank you, dear. That was a lovely thing to bring me.
@finish widow
-> end

== well_start
wren: You know the well past the south pasture? It cries. Nobody believes me. They all say it’s the wind, but the wind doesn’t say *words*.
* “What words does it say?” :: truth 3 ; start wellq -> well_words
* “I’ll go and have a look.” :: mercy 3 ; start wellq -> end
* “It’s only the wind.” :: truth -2 -> end
== well_words
wren: It says, “I’m still down here.”
-> end
== well_end
wren: Was there somebody down there?
At the bottom of the well you found a small room cut into the rock. The door bolted from the outside, and the walls were covered in tally marks. Below that was something that had come up out of the dark to answer the crying, and had stayed there, using the voice.
* Tell her all of it. :: truth 6 -> well_t
* “There was, but they aren’t down there any more. You were right to tell people.” :: mercy 5 ; truth 1 -> well_m
* “It was only the wind.” :: truth -5 ; order 2 -> well_w
* Go and ask Reeve Dobbin who put a bolt on that door. :: order 4 ; truth 4 ; flag wellBolt -> well_b
== well_t
She doesn’t say anything for quite a long time.
wren: I’m glad I kept telling people, then. Even if nobody listened.
@finish wellq
-> end
== well_m
wren: I *knew* it! I’m going to go and put a flower down for them. Is that allowed?
@finish wellq
-> end
== well_w
wren: No, it wasn’t.
She’s quite right, and she’ll go on being right about it for the rest of her life.
@finish wellq
-> end
== well_b
dobbin: That was before I was reeve. There was a bad year, and people were seeing Hollow everywhere they looked. Somebody’s sister came down with a fever, and they all thought that she was…
dobbin: I was fourteen. They gave me the lantern to hold. Why do you think I’ve been the most careful reeve this village has ever had?
@finish wellq
-> end

== dobbin_after
@flag dobbin
[if flag.levy=paid] dobbin: This is for you. I went round with a hat for it. I’m afraid it’s mostly buttons, but there’s some real money at the bottom.
[if flag.levy=paid] @gold 35
[if flag.levy=fought] dobbin: You fought three soldiers in the middle of my square! I’ve had to put it down in the village records as bad weather.
[if flag.levy=lied] dobbin: I’ve gone ahead and made that writ, just in case anybody comes looking for it. You’ve turned me into a forger, and the strange thing is, I’ve never slept better.
[if flag.levy=offered] dobbin: I think you ought to know that I was going to give them your name. I’d already written it down when you stepped forward.
[if flag.levy=commanded] dobbin: Good morning, my lord. Is it “my lord”? I’m sorry, I don’t know how any of this is supposed to work.
[if flag.levy=gave] dobbin: It was the right decision, and I’d have made it myself. I keep telling people that. I’ve told quite a lot of people by now.
[if flag.levy=walked] dobbin: I don’t blame you for it. I looked round for you when they started reading the names, that’s all. I just thought you’d want to know that I looked.
-> end

== tusk_start
marda: You’ve put on some shoulder since I last saw you. That’s good. See this hand? I’ve got three fingers left on it. The Tuskfather has the other two, somewhere in his stomach.
marda: I’ve been tracking him for nine years, and this winter I was finally going to finish it. Then I sat down to lace my boots, and I found I’d rather see the spring.
* “I’ll finish it for you.” :: mercy 2 ; ambition 2 ; start tuskq -> tusk_go
* “Does he have to die?” :: mercy 3 ; truth 2 -> tusk_ask
* “It isn’t my grudge.” :: ambition -3 -> end
== tusk_ask
marda: He killed my daughter. But I’d killed two of his young that same week, and I’ve been over it a great many times since then, and I never come out of it looking well.
marda: He’s half mad with pain these days, though, and he’s started going for the drovers. So yes, I think he does.
* “Then I’ll go.” :: mercy 2 ; start tuskq -> tusk_go
== tusk_go
marda: You’ll find him in the dip west of here, past the meadow. If he paws the ground twice, he’s about to charge the whole length of it. You can’t block that, so just make sure you’re somewhere else.
-> end
== tusk_end
marda: That’s his blood on you, isn’t it? Tell me, was he old?
* “He was old, and I think he was tired.” :: truth 3 ; mercy 2 -> tusk_a
* “He fought like a king.” :: truth -2 ; mercy 2 -> tusk_a
* “He was just meat.” :: mercy -4 -> tusk_b
== tusk_a
She nods for a while. Then she unstrings her bow, which takes some time with three fingers, and you know better than to offer to help.
@finish tuskq
-> end
== tusk_b
marda: Well, so are we all, in the end. I wouldn’t sound so proud of it.
@finish tuskq
-> end

== rook_start
osric: Did you come up by the south road? Then you’ll have seen why there’s no salt. Rook’s Rest is full of men with knives, and my wagons have to go past it or not go at all.
* “I’ll clear it out for you.” :: order 3 ; start rookq -> end
* “What do they want?” :: truth 3 -> rook_want
* “How much is the salt worth to you?” :: ambition 3 ; start rookq ; gold 80 -> rook_adv
== rook_want
osric: The same as anybody, I should think. They want a hot dinner, and nobody asking them where they were last year. It doesn’t make them any less likely to stab my drivers.
* “I’ll clear it out for you.” :: order 3 ; start rookq -> end
* “Another time, maybe.” -> end
== rook_adv
osric: Now, that’s what we call an *advance*. It means that you go and do the job afterwards. I only mention it because the last fellow found the word confusing.
-> end
== rook_end
osric: The wagons got through this morning! Do you know what people do when the salt comes in? They *cook*. The whole street smells of bacon, and that’s your doing.
@finish rookq
-> end

== copse_start
halloran: Since you’re here, and you’re armed: there are men camped in Gallows Copse, on the fen road. They’re deserters from the Fourth Hammers, going by their badges. So far they’ve robbed eleven people and hurt three.
[if in.brannoc] brannoc: The Fourth was my company. I’d been wondering what happened to the rest of them.
halloran: If I send guards out there, I’ll lose four of them. So I’m asking you instead.
* “I’ll deal with them.” :: order 4 ; start copse -> end
* “They ran from Tolley. Do you know what happened there?” :: truth 4 ; mercy 2 ; start copse -> copse_tolley
* “Not today.” -> end
== copse_tolley
halloran: I know exactly what happened there. I also know a carter with one eye who’s never been near Tolley in his life. Both of those things are true, and I have to do something about it anyway. That’s more or less the whole job.
-> end
== copse_end
halloran: I hear it’s done. How many of them were there, at the end?
* “I killed all of them.” :: truth 3 -> copse_all
* “They won’t trouble you again. Can we leave it at that?” :: truth -2 ; mercy 2 -> copse_leave
* “I buried them with their badges on.” :: mercy 4 ; order 2 ; bond brannoc 10 -> copse_bury
== copse_all
halloran: Right. I’ll go and tell the carter. I don’t suppose it’ll give him his eye back.
@finish copse
-> end
== copse_leave
halloran: Very well. I’m learning not to pull at loose threads when you’re standing nearby.
@finish copse
-> end
== copse_bury
[if in.brannoc] brannoc: Thank you for that. Joss would have said it was a lot of fuss over nothing, and he’d have been so pleased.
halloran: That’s more than Thorne would have done for them. Here, take the money.
@finish copse
-> end

== pit_start
teague: Well, would you look at the *shoulders* on you! Tell me, love, have you ever hit somebody for money?
teague: It’s three rounds, behind the east wall. The first lot will be drunk, the second lot are actually good, and the third one’s my nephew. We’d rather you didn’t kill anybody. It isn’t a rule, exactly, but it does upset the regulars.
* “Put me down for it.” :: ambition 3 ; start pit -> pit_go
* “Who’d be betting against me?” :: truth 1 ; ambition 2 -> pit_who
* “Maybe later.” -> end
== pit_who
teague: Everybody who’s met my nephew.
* “Put me down for it.” :: ambition 3 ; start pit -> pit_go
* “Maybe later.” -> end
== pit_go
teague: Just come round to the east side when you’re ready. I’d recommend being about level twenty, and having a light lunch.
-> end
== pit_one
teague: Ladies, gentlemen and sailors! On my left we have three men who really should have stopped at two drinks! And on my right… I’m sorry, love, what do we call you?
* “{name}.” :: truth 1 -> pit_go1
* “I’m nobody.” :: ambition -3 -> pit_go1
* “You can call me your next king.” :: ambition 5 -> pit_go1
== pit_go1
teague: Lovely! Off you go, then, and do mind the furniture!
@next pit 1
@wave pit1 bandit,bandit,bandit 98 398 20
-> end
== pit_two
teague: Up you get, boys, there’s soup for you inside. On to the second round! I should warn you that this lot have *practised*!
@wave pit2 concord,lancer,bandit_archer 98 398 22
-> end
== pit_three
teague: And now, the light of my life and the terror of my kitchen, please welcome my nephew, BARNABY!
@wave pit3 concord_champion 98 398 25
-> end
== pit_end
The champion sits down hard and looks at his hands. Then he says, in a very small voice, “Can I stop now, Auntie?”
* Help him up. :: mercy 4 -> end
* Raise your fist to the crowd. :: ambition 4 -> end
* Bow to him. :: order 3 ; mercy 1 -> end
== pit_pay
teague: It turns out he’s wanted to be a baker for *years*, and he was too polite to tell me. Here are your winnings, and I’ll show you a trick that an old boyfriend of mine used to do with his guard down.
@finish pit
-> end

== bounty
clerk: This is the bounty desk. We pay by the head, but I’d be very grateful if you didn’t bring me the heads.
@bounty
-> end

== hag_start
dunla: We pay the Hagstones every year. It’s mostly eels, with a bit of silver, and in return the mud stays where it is.
dunla: This spring they sent us a list instead. There was one name on it, and she’s eight years old.
* “They’re not having her.” :: mercy 5 ; order -2 ; start hag -> hag_go
* “What happens if you don’t pay?” :: truth 4 ; start hag -> hag_what
* “It’s one child, against a whole village.” :: mercy -4 ; ambition 2 ; start hag -> hag_one
== hag_what
dunla: There used to be forty houses in Stiltmarsh. If you ever wonder why the mud’s so deep here, that’s what is at the bottom of it.
-> hag_go
== hag_one
dunla: You can say that to me again once you’ve met her. She’ll want to show you her frog.
-> hag_go
== hag_go
dunla: The bog folk guard the ring, so you’ll have to go through them. When you get to the altar, ask it what it thinks we owe.
-> end
== hag_altar
Nine stones lean in towards each other. If you’re unwise enough to look for a face in the mud between them, you’ll find one.
“RENT,” it says. It doesn’t use words, exactly. It feels more like having a chair pulled out from under you.
ithe: It is reading that from something. There must be an agreement. Ask if you can see it.
kharuun: Or make it a better offer. A worse one also works, if you say it in the right voice.
* Ask to see the contract. :: truth 6 ; flag hagEnd contract ; next hag 2 -> hag_c
* “You’ll take what I give you, or I’ll have this whole fen drained.” :: ambition 7 ; order 3 ; flag hagEnd threat ; next hag 2 -> hag_t
* Offer it something of your own: a memory. :: mercy 6 ; ambition -4 ; flag hagEnd memory ; next hag 2 -> hag_m
* Forge the old reeve’s signature on a receipt. :: truth -7 ; voice maelis 4 ; flag hagEnd forged ; next hag 2 -> hag_f
* Break the altar. :: order -4 ; mercy -2 ; voice dray 4 ; flag hagEnd broken ; next hag 2 -> hag_b
== hag_c
The contract is written on eel skin. It says “a child of the village, when asked, *or its equal in patience*.” It seems that nobody has read the second half in two hundred years.
You send for a tortoise. The mud looks it over for a very long time, and is satisfied.
-> end
== hag_t
The face studies you, and you get the feeling that something down there is working out what a canal would do to it. Then it sinks, very slowly, without taking its eyes off you.
-> end
== hag_m
You give it the first time you ever saw snow. You know that you had a memory like that, but the place where it used to be is completely smooth.
-> end
== hag_f
maelis: Put a loop on the G. He always put a loop on his Gs. There, that’s perfect. I’m so happy that I could cry.
-> end
== hag_b
It cracks straight down the middle. All over the fen, a number of things that had been keeping still stop keeping still.
-> end
== hag_end
dunla: The mud’s gone down by a hand’s width since last night. What on earth did you *do*?
[if flag.hagEnd=contract] you: I read the contract.
[if flag.hagEnd=contract] dunla: You *read* it. Two hundred years, and nobody ever thought to… Excuse me. I’m going to go and shout at some graves.
[if flag.hagEnd=threat] dunla: It’s afraid of you. I didn’t know that it could be afraid. I’m not sure how I feel about living on top of something that is.
[if flag.hagEnd=memory] dunla: You gave it something of yours, didn’t you? I can see where it’s missing. Come here and sit down, you great fool, and I’ll get you some soup.
[if flag.hagEnd=forged] dunla: It’s showing everyone a receipt signed by my grandfather. My grandfather couldn’t write. Still, I’m not going to be the one to tell it.
[if flag.hagEnd=broken] dunla: We lost two houses last night. She’s still got her frog, though, and I’d have chosen the same. I just want you to know that it was a choice, and that somebody paid for it.
@finish hag
-> end

== cooling_start
sabela: Put your hand on that. Go on, it won’t hurt you, and that’s the whole trouble. That’s a kiln, and it’s *cold*. It’s been lit for four hundred years, and on Thursday the spirit inside it just went out like a candle.
sabela: People think that they’re beasts, but they aren’t. One of my grandmothers is in one of them. If you can bring me two live cores, I think I can coax this one back.
* “I’ll bring them to you.” :: mercy 3 ; start cooling -> end
* “What if it wanted to go out?” :: truth 4 ; mercy 2 ; start cooling -> cooling_want
* “What does Kilnrest pay?” :: ambition 2 ; start cooling -> end
== cooling_want
sabela: Then it can say so to my face. We’re *family*. You don’t just go out on your family without a word.
-> end
== cooling_end
sabela: You got two of them, and they’re both still beating! Stand well back. I usually lose my eyebrows on this part.
The kiln takes a breath. Deep in the fire, something like an old woman turns over and pulls the blankets up.
sabela: She says she wants ten more minutes. She says that she was only *resting her eyes*. After four hundred years! I nearly had to close the bakery!
* “Tell her good morning from me.” :: mercy 3 ; order 1 -> cooling_fin
* “Can you ask her what she knows about the Mantle?” :: truth 4 -> cooling_ask
== cooling_ask
sabela: She says that it started out as a bit of red thread. Somebody tied it round their arm so that they wouldn’t forget something, that’s all, and it was only ever meant to stay on until supper.
ithe: I am writing that down in extremely large letters.
@flag clueKnot
-> cooling_fin
== cooling_fin
@finish cooling
-> end

== granary_start
odile: Please don’t look at me. Look at the wall. As far as anyone knows, I’m counting it, and you’re admiring it.
odile: I’ve been through eleven years of the grain tithe. I took off the bread, and I took off the rats, and I was generous to the rats. That still leaves nine winters of wheat that isn’t anywhere.
odile: There’s a hill in the eastern Vale with a door in the side of it. I’m only a clerk, so all I’m allowed to be is *suspicious*.
* “I’ll go and see what’s behind the door.” :: truth 5 ; start granaryq -> end
* “Why are you telling me?” :: truth 2 ; start granaryq -> granary_why
* “I could report you for this.” :: order 4 ; mercy -4 -> granary_rep
== granary_why
odile: You’re already on every list that they’ve got. I couldn’t get you into any more trouble, so it seemed efficient.
-> end
== granary_rep
odile: You could, and I’ve had a bag packed since March in case somebody did. But you’re not going to, are you? You’d have gone quietly and done it, instead of telling me.
-> end
== granary_end
odile: Well? You’ve got flour on your collar, by the way.
You found nine winters of wheat behind that door, sealed up and guarded by men who’d been forgotten there. On the inside, somebody had chalked two words in very neat handwriting: “For after.”
* “It’s all there. You should tell everyone.” :: truth 7 ; order -5 ; flag grain told -> granary_told
* “Thorne’s saving it up. I think he knows something’s coming.” :: truth 5 ; order 1 ; flag grain after -> granary_after
* “It was empty.” (You’d rather keep this one for yourself.) :: truth -7 ; ambition 6 ; flag grain held -> granary_held
* “Let’s give it away quietly, a sack at a time, and lose it in your sums.” :: mercy 6 ; truth -3 ; flag grain leaked -> granary_leak
== granary_told
odile: I’ve already made forty copies. I’m going to go and stand on something high and read one of them out. Goodness, feel my *heart*.
@finish granaryq
-> end
== granary_after
odile: What sort of something? You don’t starve three provinces just in case it rains. You’d only do that if you knew exactly which day it was going to.
@finish granaryq
-> end
== granary_held
odile: It was empty. I see. Then I must have made a mistake somewhere.
She doesn’t make mistakes, and as you leave you can hear her writing something down.
@gold 9000
@finish granaryq
-> end
== granary_leak
odile: I have been accurate for forty years, and you want me to start getting things *wrong*. On purpose, and in people’s favour.
She has gone quite pink.
odile: Yes. Yes, do you know, I think I’d be very good at that.
@finish granaryq
-> end

== tide_start
ysolt: Two hundred years ago the sea rose up over this town, and my people asked it to stop, and it did. But they were standing in it at the time, and we have never found a way to free them without letting the wave fall.
ysolt: We go down to the ice on their birthdays, and we knock, so that they know we came. This year, somebody knocked back.
* “I’ll go down and look.” :: mercy 4 ; start tide -> end
* “Do you want them to be alive? Or do you want it to stop?” :: truth 6 ; start tide -> tide_want
* “It might be something else that’s knocking.” :: truth 2 ; order 1 ; start tide -> end
== tide_want
ysolt: That is the first honest question that anybody has asked me in years, and I am ashamed to say that I do not know. Perhaps when you have seen who it is, you can tell me which one I ought to want.
-> end
== tide_end
ysolt: There is ice in your hair. Did you see who it was?
In the deepest chamber you found a girl of about twelve behind a foot of clear ice. She was awake, and she was knocking with one knuckle, very patiently. She’d been doing it for two hundred years, and she’d only just worked out the right angle.
* “It was your sister. She’s awake, and she’s been awake the whole time.” :: truth 7 -> tide_t
* “It was nobody. The ice was settling.” :: truth -6 ; mercy 2 -> tide_l
* “She wants to know if it’s all right to stop holding the wave.” :: mercy 5 ; truth 3 -> tide_m
== tide_t
Ysolt doesn’t make a sound. She folds up quite slowly, like somebody sitting down in church.
ysolt: The whole time. Then I will go down and sit with her, every single day, until I have found some way to do this that is neither of the two I was given.
@flag tideEnd truth
@finish tide
-> end
== tide_l
ysolt: It was settling. Yes, I suppose that ice does do that.
That night, very faintly, you hear somebody in Veilhold knocking back.
@flag tideEnd lie
@finish tide
-> end
== tide_m
ysolt: And what did you tell her?
you: I told her that it wasn’t up to me.
ysolt: No, it is up to me. It has been up to me since I was nine years old. Thank you for carrying the question all the way back up those stairs.
@flag tideEnd asked
@finish tide
-> end

== bell_start
tam: There are two hundred and eleven bells in the Hall. Each one has been struck once by lightning, and once by a monk who had something to say. Well, two hundred and ten of them have.
tam: Nobody has ever struck the last one. Every time one of us gets close to it, we find that we’ve got nothing to say after all. My knees won’t manage the stairs any more, so I’d like you to go and find out why.
* “I’ll go.” :: truth 3 ; start bell -> end
* “Maybe it’s waiting for somebody who doesn’t want anything.” :: ambition -4 ; truth 2 ; start bell -> bell_maybe
* “What would it be worth, if I struck it?” :: ambition 4 ; start bell -> bell_worth
== bell_maybe
tam: Ha! In that case, *you’d* better leave that arm outside.
-> end
== bell_worth
tam: It would be worth everything, or nothing at all. We’ve had some very long meetings about it.
-> end
== bell_end
tam: So, you’ve been to see it. Did you hear anything?
You stood in front of the bell for quite some time, and while you did, all six of the voices stopped talking. It was the first real quiet you’ve had since the Hollow. In the middle of it there was a small, tidy space that was exactly your size.
* “I struck it.” :: ambition 5 ; flag bellEnd struck -> bell_s
* “I left it alone.” :: ambition -5 ; flag bellEnd left -> bell_l
* “There was a seventh voice in there.” :: truth 7 ; flag clueFirst -> bell_v
== bell_s
tam: And what did you say?
you: I said my name.
tam: Ah. Then I’m afraid it’ll be a very long time before it’s finished with *that*.
@finish bell
-> end
== bell_l
tam: Good for you. I went in there once with a whole speech prepared. I was an idiot, but I did have excellent knees.
@finish bell
-> end
== bell_v
The old monk goes very still.
tam: There were always seven. We stopped teaching people that. If a mark like that has a first owner, you see, then there’s somebody it could be *given back* to, and nobody liked the sound of that.
first: Hello, Tam.
Brother Tam can’t possibly have heard that. All the same, he starts to cry, and he’s smiling.
@finish bell
-> end

== camp_brannoc
? bond.brannoc<-20 -> bran_cold
brannoc: Aye? What can I do for you?
* “How are you holding up?” -> bran_t1
* [if bond.brannoc>=15&!flag.branTolley] “Will you tell me about Tolley?” :: flag branTolley -> bran_t2
* [if bond.brannoc>=30&!flag.branDoor] “What will you do when this is all over?” :: flag branDoor -> bran_t3
* [if bond.brannoc>=40&flag.branDoor&!romance] “I don’t want you to go anywhere when it’s over.” -> bran_love
* [if flag.love_brannoc] Lean against him for a while. :: bond brannoc 1 -> bran_lean
* “Wait for me at the next waystone.” :: bench brannoc -> bran_wait
* “Nothing. Carry on.” -> end
== bran_cold
brannoc: I said I’d fight beside you, and I will. But I’d just as soon not talk, if it’s all the same to you.
* “I understand.” -> end
* “If there’s something you want to say, then say it.” :: truth 3 ; bond brannoc 6 -> bran_cold2
== bran_cold2
brannoc: I nailed four doors shut because a man I trusted told me to. So now I listen very carefully to anybody I’m following, and I’ve been listening to you, and I don’t like all of what I hear.
-> end
== bran_t1
[if flag.levy=paid|flag.levy=offered] brannoc: I’m better than I was. I heard about what you did over that levy, and I’ve been trying to deserve the company ever since.
[if flag.ward=freed] brannoc: I keep thinking about them coming up the ward steps, holding hands. It’s a much better thing to think about than what I had before.
[if flag.ward=burned] brannoc: I’ve smelled that kind of smoke before. I’ll be all right. Just give me a night or two where I don’t have to sit near the fire.
[if flag.aldricDone] brannoc: That knight stayed at his post for thirty years. I lasted four doors before I ran, and I’m starting to think that I was the sane one.
brannoc: My knees hurt, and the hammer gets heavier every year. But I slept all the way through last night, so on the whole I’d say I’m doing well.
-> end
== bran_t2
brannoc: There was a woman at the fourth door. She didn’t shout at me. She held it shut from the *inside* while I was nailing it, so that it would go in straight. I think she believed we were keeping something out.
* Don’t say anything. Just stay with him. :: mercy 3 ; bond brannoc 10 -> bran_t2b
* “You stopped, though. Most of them didn’t.” :: mercy 2 ; bond brannoc 6 -> bran_t2b
* “I think you should go back there.” :: truth 3 ; order 2 ; bond brannoc 7 ; flag branReturn -> bran_t2c
== bran_t2b
brannoc: I’ve never told anybody that before. It turns out that it’s exactly as bad when you say it out loud. I’m glad to know that, at least.
-> end
== bran_t2c
brannoc: Aye, I should. There’ll be somebody still there. There always is. I’d want you with me, if you were willing to come.
-> end
== bran_t3
brannoc: I’d like to make doors, and I’ll thank you not to laugh. I mean good ones, that open.
* “I’ll buy the first one.” :: mercy 3 ; bond brannoc 10 -> end
* “You’re a soldier, Brannoc.” :: order 3 ; bond brannoc -6 -> end
* “Can you make me one with a very large lock?” :: truth -1 ; bond brannoc 5 -> end
== bran_love
He goes a remarkable colour, all the way down his neck.
brannoc: I’m not quick at this sort of thing, and I’d want to do it properly. Would it be all right if I just stood here for a minute first?
* Take his hand. :: romance brannoc ; bond brannoc 10 -> bran_love2
* “Take as many minutes as you like.” :: romance brannoc ; bond brannoc 10 -> bran_love2
* “I only meant as a friend.” -> bran_friend
== bran_love2
His hand is about the size of a loaf of bread, and he’s holding yours as if it were the one that might break.
oressa: Everybody look at the hills, please. That means all of you. Dray, I said the *hills*.
-> end
== bran_friend
brannoc: Oh! Oh, thank goodness. I’d have been terrible at the other thing. I make a very good friend, though. You can ask anybody.
-> end
== bran_lean
It’s like leaning against a barn that’s been in the sun all day. After a while you notice that he’s humming.
-> end
== bran_wait
brannoc: Right you are. I’ll find something that needs mending.
-> end

== camp_sera
? bond.sera<-20 -> sera_cold
sera: What? I wasn’t doing anything. Why, what does it look like I was doing?
* “How are you?” -> sera_t1
* [if bond.sera>=20&!flag.seraWhy] “Why purses, of all things?” :: flag seraWhy -> sera_t2
* [if flag.teoKnown&bond.sera>=15&!flag.seraTeo] “Tell me about Teo.” :: flag seraTeo -> sera_t3
* [if bond.sera>=40&!romance] “You keep looking at me when you think I won’t notice.” -> sera_love
* [if flag.love_sera] Steal her hat. :: bond sera 1 -> sera_hat
* “Wait for me at the next waystone.” :: bench sera -> sera_wait2
* “Nothing.” -> end
== sera_cold
[if !flag.share=third] sera: I’m only here for the money, and you don’t pay me. I’ll let you work out for yourself how close I am to leaving.
[if flag.share=third] sera: I’m only here for my third, and lately it hasn’t felt like enough. I’ll let you work out for yourself how close I am to leaving.
* “I’d be sorry if you went.” :: truth 3 ; bond sera 6 -> end
* “Then go.” :: mercy -3 ; leave sera ; flag sera gone -> end
== sera_t1
[if flag.ward=kept] sera: Please don’t ask me that. I’m being professional. This is what my face looks like when I’m being professional.
[if flag.ward=freed] sera: I keep running into people I thought I’d have to stop looking for. It’s wonderful, and I can’t stand it. I had to go and steal a pie just to calm down.
[if flag.aldricDone] sera: He waited there for thirty *years*. I can’t even wait in a queue.
sera: I’m fine! I’m always fine. And before you ask, no, that isn’t one of the things I lie about.
-> end
== sera_t2
sera: You find out who somebody is. You see what they carry, and how long it takes them to notice, and what they say when they do. You noticed in about four seconds, and you looked *impressed*. I nearly gave it straight back.
* “Four seconds? I noticed in two.” :: truth -2 ; bond sera 9 -> end
* “I didn’t notice at all. Somebody told me.” :: truth 4 ; bond sera 7 -> end
* “You ought to stop doing it.” :: order 4 ; bond sera -5 -> end
== sera_t3
sera: He was so funny. He was much funnier than I am. He used to do this impression of the way the bishop walks.
sera: He started going grey at the edges in the spring. He said it was like being hungry in a room full of food, and I told him the doctor would sort it out. I walked him there myself.
* “You were trying to save him.” :: mercy 4 ; bond sera 10 -> sera_t3b
* “Will you show me the walk?” :: mercy 2 ; ambition -1 ; bond sera 14 -> sera_t3c
* “I should have been the one asking questions that night.” :: truth 3 ; bond sera 6 -> sera_t3b
== sera_t3b
sera: Yeah. Well. I’m just going to go and check that tree for ambushes.
-> end
== sera_t3c
She stares at you. Then she gets up, tucks in her chin, and does a very small, very grand waddle across the grass. She makes it all the way to the end before her face goes.
-> end
== sera_love
sera: I look at *everyone*. It’s part of the job.
sera: All right, fine, I look at you the most. You’re very annoying to look at. You’ve always got this expression as if you’re just about to do something.
* Kiss her. :: romance sera ; bond sera 10 -> sera_love2
* “What do you think I’m about to do?” :: romance sera ; bond sera 10 -> sera_love3
* “I should probably check my purse.” -> sera_friend
== sera_love2
She’s laughing before you’ve quite finished. She isn’t laughing at you. It’s the way people laugh when they find money in an old coat.
sera: I’d like it on record that *you* started it, in case it ever turns out to be a crime.
-> end
== sera_love3
sera: This.
And she does it first.
maelis: Oh, *well* played, both of you.
-> end
== sera_friend
sera: You really should. I’ve had it since breakfast.
-> end
== sera_hat
sera: Hey, that’s MY trick! Come back here! I mean it, come BACK here!
-> end
== sera_wait2
sera: You’re going to leave me somewhere *unattended*? That’s very brave of you.
-> end

== camp_isolde
? bond.isolde<-20 -> iso_cold
isolde: You’ve been hovering there for a while now. What is it?
* “How’s the dark today?” -> iso_t1
* [if bond.isolde>=20&!flag.isoEleven] “What was it like, those eleven days?” :: flag isoEleven -> iso_t2
* [if bond.isolde>=30&!flag.isoList] “Can I see your list of names?” :: flag isoList -> iso_t3
* [if bond.isolde>=40&!romance] “I’m glad you came back.” -> iso_love
* [if flag.love_isolde] Bring her some tea, and don’t say anything. :: bond isolde 1 -> iso_tea
* “Wait for me at the next waystone.” :: bench isolde -> iso_wait
* “Nothing.” -> end
== iso_cold
isolde: I’m writing up my notes about you. You’d be surprised how seldom you come out of them as the hero.
* “Read me some of it.” :: truth 5 ; bond isolde 8 -> iso_cold2
* “Good. Keep it honest.” :: truth 2 ; bond isolde 3 -> end
== iso_cold2
isolde: “Tuesday. Didn’t look back at the village.” I’ve underlined that one. There’s more, but I’ll wait to read you the worst of it until I think you’ll listen.
-> end
== iso_t1
[if flag.ward=drew] isolde: Mine’s quiet, but yours has been louder ever since the ward. Tell me something about turnips. You can’t, can you? I didn’t think so. I’m going to keep asking, all the same.
[if flag.ward=kept] isolde: It keeps asking me about the person who held the lamp. I’ve told it to mind its manners.
[if flag.aldricDone] isolde: I could hear Aldric for weeks, you know, before we ever met him. He was counting. I’ve started to miss it, which is ridiculous.
isolde: It’s being very polite today, and it’s curious about owls. How are your six?
-> end
== iso_t2
isolde: Imagine wanting something so badly that you stop, and the wanting carries on without you, walking around in your shoes. You aren’t even sad about it, because there’s nobody left in there to be sad.
isolde: Then one day I could smell soup, and I thought, “That needs salt.” And there I was again. Other people come back for love, I expect. I came back because I had an opinion.
* “That’s as good a reason as any.” :: mercy 2 ; truth 2 ; bond isolde 10 -> end
* “Is that going to happen to me?” :: truth 5 ; bond isolde 9 -> iso_t2b
== iso_t2b
isolde: It might. So I’d like you to have opinions, please, as many as you can. Be difficult about your food. I’m completely serious.
-> end
== iso_t3
It’s a baker’s receipt book. There are forty-three names in it, and beside each of them is one small fact. *Corin hated thunder. Ysmay could whistle two notes at once.*
[if flag.teoKnown] Beside Teo’s name she has written, *He did an impression of the bishop’s walk.*
isolde: The doctor wrote down the doses and the dates. I thought that somebody ought to keep the rest of it.
* Add a name of your own. :: truth 4 ; mercy 3 ; bond isolde 12 -> iso_t3b
* “This is worth more than his ledger.” :: mercy 3 ; bond isolde 10 -> end
== iso_t3b
She reads what you’ve written. She doesn’t ask you who it was. She just blots the ink for you, so that it won’t smudge.
-> end
== iso_love
isolde: People do say that to me. What they usually mean is that they’re glad I’m not still dead in their cellar.
* “I mean that I’m glad you’re here, being difficult about soup.” :: romance isolde ; bond isolde 10 -> iso_love2
* “I meant it plainly, as a friend.” :: truth 2 ; bond isolde 4 -> iso_friend
== iso_love2
isolde: I ought to warn you that I’m cold all the time, and that I talk in my sleep, and that it isn’t always me who’s doing the talking.
isolde: You haven’t moved. People usually move away at that part. Come here, then. You’re warm, and I’ve been wanting somebody’s hand to hold for about a year.
-> end
== iso_friend
isolde: Plainly is good. I like things to be plain. I’m going to put that one in the book.
-> end
== iso_tea
She drinks it, and tells you that it needs honey. For a moment she looks completely alive.
-> end
== iso_wait
isolde: I’ll go and sit by the stone. It hums to itself all day and it makes people uneasy, so we’ve got a lot in common.
-> end

== camp_corvane
? bond.corvane<-20 -> cor_cold
corvane: Report. I’m so sorry, that was habit. I meant to say hello.
* “At ease, Captain.” -> cor_t1
* [if bond.corvane>=25&!flag.corList] “How many of the hundred and twelve do you remember?” :: flag corList -> cor_t2
* [if bond.corvane>=25&!flag.corThorne] “What’s Thorne like?” :: flag corThorne -> cor_t3
* [if bond.corvane>=40&!romance] “You could call me by my name, you know.” -> cor_love
* [if flag.love_corvane] Undo the top buckle, which she always does up too tight. :: bond corvane 1 -> cor_buckle
* “Hold here at the next waystone.” :: bench corvane -> cor_wait
* “Dismissed.” -> end
== cor_cold
corvane: I have served under people I despised before. One gets quite good at it. You won’t notice any difference in my work.
* “I’d rather you told me what’s wrong.” :: truth 3 ; bond corvane 6 -> end
* “Good.” -> end
== cor_t1
corvane: I’m not a captain any more. I gave the chain to Harl. I still keep reaching up to check that it’s straight.
-> end
== cor_t2
corvane: I remember all of them, in order. Please don’t mistake that for virtue. I did try to forget them, but I have a very well trained memory.
corvane: Hollowmere was number one hundred and ten. In the report, you’d have been listed under “and one other.”
* “Then we’ll go to every one of them.” :: mercy 5 ; order 2 ; bond corvane 14 ; flag corVisit -> end
* “They’re not going to forgive you.” :: truth 5 ; bond corvane 9 -> cor_t2b
* “It was a war.” :: truth -3 ; order 2 ; bond corvane -4 -> end
== cor_t2b
corvane: No, they aren’t. I’d been hoping that somebody would say so. Everybody else has been so terribly *kind* about it.
-> end
== cor_t3
corvane: He’s gentle, and nobody ever warns you about that. He’ll ask after your mother. He knows every one of his soldiers by name. And he’ll explain to you, very patiently, why it has to be your village.
corvane: He keeps an empty chair at his table, too. I’ve never met anybody who was fool enough to ask him about it.
@flag thorneChair
-> end
== cor_love
corvane: I couldn’t possibly do that. It would count as fraternisation.
corvane: Although I have looked into it. You don’t hold a rank, so technically there’s no regulation against it.
* “You looked it up?” :: romance corvane ; bond corvane 10 -> cor_love2
* “Then nobody can stop us. Come here.” :: romance corvane ; bond corvane 10 -> cor_love2
* “Let’s keep things professional.” -> cor_prof
== cor_love2
corvane: I checked in three separate volumes, {name}.
She says your name as if it had been issued to her, and she wasn’t sure whether she’d be allowed to keep it.
-> end
== cor_prof
corvane: Yes, of course. That’s exactly what I was about to say.
-> end
== cor_buckle
corvane: That’s supposed to be fastened. It’s in the regulations.
She doesn’t do it up again.
-> end
== cor_wait
corvane: I’ll hold here, then. I expect I can find something to put in alphabetical order.
-> end

== leave_brannoc
brannoc: I’ve packed my things. It didn’t take long, since I’ve only got the one bag.
brannoc: There’s a voice that tells me when it’s time to put the hammer down and walk away. I didn’t listen to it soon enough at Tolley. It’s been talking to me again for a while now, and it’s been talking about you.
* “I’m sorry, Brannoc.” :: truth 2 -> leave_b2
* “Then you’re a coward.” :: mercy -4 -> leave_b2
* [if !flag.kept_brannoc] “Stay. I’ll do better than this.” :: mercy 3 ; flag kept_brannoc ; bond brannoc 25 -> leave_b3
== leave_b2
brannoc: Aye, well. You look after yourself.
@leave brannoc
@flag brannoc gone
-> end
== leave_b3
He puts the bag down again. He doesn’t unpack it, though.
-> end
== leave_sera
sera: This is me leaving without stealing anything. I’d like you to appreciate it, because it’s killing me.
* “Go on, then.” -> leave_s2
* [if !flag.kept_sera] “Wait. What did I do?” :: truth 3 ; flag kept_sera ; bond sera 24 -> leave_s3
== leave_s2
@leave sera
@flag sera gone
Three days later you find out that she did take one thing after all. It was your spoon.
-> end
== leave_s3
sera: You used to ask people things. Now you just *tell* them. Except that you asked me just now, didn’t you? Ugh. All right, I’ll give it one more week.
-> end
== leave_isolde
isolde: I’ve stopped writing about you. I only noticed this morning. There wasn’t anything to put down that I hadn’t already said about you before.
* [if !flag.kept_isolde] “Then write that down.” :: truth 4 ; flag kept_isolde ; bond isolde 24 -> leave_i2
* “Goodbye, Isolde.” -> leave_i3
== leave_i2
isolde: Well, that’s new. Damn it. Now I’ll have to stay and see whether you do it again.
-> end
== leave_i3
@leave isolde
@flag isolde gone
The dark goes with her. You hadn’t realised that it had been keeping the wind off you.
-> end
== leave_corvane
corvane: I’m resigning. I’ve put it in writing, in case you’d like to have something to file.
* “I accept.” -> leave_c2
* [if !flag.kept_corvane] “I refuse. Tell me what’s wrong.” :: order 3 ; flag kept_corvane ; bond corvane 24 -> leave_c3
== leave_c2
@leave corvane
@flag corvane gone
You read it afterwards. The handwriting is beautiful, and every word of it is true.
-> end
== leave_c3
She tells you. It takes two hours, and she’s organised it under headings. All of it is fair.
-> end

== choir_oressa
oressa: You are allowed to be tired, you know. I never let myself be tired, and look where it got me. I’m one sixth of an engraving.
* “Did the city ever thank you?” :: truth 3 ; voice oressa 2 -> cho_o1
* “What did you want, back at the start?” -> cho_o2
* “Can you be quiet for a while, please?” :: voice oressa -8 -> cho_quiet
* That’s all for now. -> end
== cho_o1
oressa: They put up a very handsome statue. It’s of somebody rather taller than me.
-> end
== cho_o2
oressa: I wanted a bakery. I’d even paid the deposit on it. Then they needed somebody to hold the gate, and it seemed rude to bring it up.
-> end
== choir_kharuun
kharuun: You have questions. That is good. A ruler with no questions is only a statue with an army.
* “What happened to the twelfth kingdom?” :: truth 4 -> cho_k1
* “How do I make people listen to me?” :: ambition 3 ; voice kharuun 2 -> cho_k2
* “Can you be quiet for a while, please?” :: voice kharuun -8 -> cho_quiet
* That’s all for now. -> end
== cho_k1
He’s silent for so long that you wonder whether he’s left.
kharuun: It was very small, and it was the one that I came from. Ask me about something else.
-> end
== cho_k2
kharuun: First you feed them. Then you make sure that you are right. Only after that should you be loud. Almost everybody does those three in the wrong order.
-> end
== choir_sill
sill: Are we going somewhere? Please tell me we’re going somewhere.
* “Do you ever regret walking away?” :: truth 3 -> cho_s1
* “What was your best sunset?” :: ambition -2 ; voice sill 2 -> cho_s2
* “Can you be quiet for a while, please?” :: voice sill -8 -> cho_quiet
* That’s all for now. -> end
== cho_s1
sill: The side I walked away from lost, you know. I found out in a bar, eleven years later. I sat there and finished my drink, and I sometimes feel as if I’ve been finishing it ever since.
-> end
== cho_s2
sill: That would be the Stormspine, in October, from the wrong side of a cliff. It was so good that you could hear it.
-> end
== choir_maelis
maelis: There you are! You look *wonderful*. That was a lie, by the way. Wasn’t it nice, though?
* “What did you write in that letter?” :: truth 2 ; voice maelis 1 -> cho_m1
* “Teach me something.” :: truth -3 ; voice maelis 3 -> cho_m2
* “Can you be quiet for a while, please?” :: voice maelis -8 -> cho_quiet
* That’s all for now. -> end
== cho_m1
maelis: I wrote, “Your son is alive. Withdraw your army.” So he did, and nine thousand people lived, and he went home and laid an extra place at the table.
maelis: I’m told he did that every night for years.
-> end
== cho_m2
maelis: Never lie about the facts, dear. Lie about how you *feel* about them. Nobody ever thinks to check that.
-> end
== choir_dray
dray: Yeah? What do you want?
* “Did you ever stop?” :: mercy 2 -> cho_d1
* “How do you kill something that’s bigger than you?” :: mercy -1 ; voice dray 3 -> cho_d2
* “Can you be quiet for a while, please?” :: voice dray -8 -> cho_quiet
* That’s all for now. -> end
== cho_d1
dray: I did once. There was this kid, and he had a dog, so I went round the other way. You won’t find that written down anywhere.
ithe: I wrote it down.
dray: Did you? Huh.
-> end
== cho_d2
dray: You get in close, where it doesn’t know what to do with you. Big things hate that. Lock on to it, wait for the white flash, knock the blow aside, and then you’ve got all the time in the world.
-> end
== choir_ithe
ithe: I am listening. I am always listening. My employers used to complain about it.
* “What was on page two hundred and six?” :: truth 5 ; voice ithe 3 -> cho_i1
* “Who was the last bearer?” :: truth 3 -> cho_i2
* “Can you be quiet for a while, please?” :: voice ithe -8 -> cho_quiet
* That’s all for now. -> end
== cho_i1
ithe: It was the name of the first bearer. They burned every copy of it, and then they burned me. I can remember writing the name down, but I cannot remember what it was. That is not how forgetting works. I think that somebody *cut* it out.
@flag clueName
-> end
== cho_i2
ithe: He is not in here with the rest of us. Had you noticed? There are six voices, and he carried the thing for longer than any of us did. When a bearer dies with the mark on their arm, they stay. So it cannot have been on his when he died.
@flag clueLast
-> end
== cho_quiet
It goes quiet on that side. You hadn’t realised how much of the noise in your head was company.
-> end
`;
