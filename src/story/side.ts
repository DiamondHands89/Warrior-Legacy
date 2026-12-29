/** Side stories, shops, companions and the Choir. */
export const SIDE = `
== goat_start
hob: You haven’t seen a goat, have you? White. Superior expression. Answers to Duchess, or doesn’t.
hob: Two days she’s been out. I’m not worried. I’ve just been standing in the yard since Monday.
* “I’ll find her.” :: mercy 3 ; start goat ; next goat 1 -> goat_go
* “What’s it worth?” :: ambition 2 ; start goat ; next goat 1 -> goat_pay
* “It’s a goat, Hob.” :: mercy -2 -> goat_no
== goat_pay
hob: Seventy crowns and some stew. That’s all there is. That’s including the stew.
-> goat_go
== goat_go
hob: She likes the west meadow, past the shields. If she looks at you like you owe her money, that’s her.
-> end
== goat_no
hob: She’s not, though. She’s really not.
-> end

== goat_found
The goat is lying in the long grass with her chin on a Hollow’s knee. The Hollow is stroking her ears. It has worn a small bald patch.
It looks up at you. Its chest-light is very dim. It does not reach for the sword beside it.
gentle: …good… goat.
[if flag.mantle] ithe: That is not in any of my books. They do not do that. They do not *like* things.
[if flag.mantle] dray: It’s one of them. It’ll turn. They all turn.
* Sit down, and let it finish. :: mercy 5 ; truth 1 ; flag goatEnd left ; next goat 2 -> goat_sit
* “She has to go home, friend.” Hold out your hand for the rope. :: mercy 3 ; order 3 ; flag goatEnd home ; next goat 2 -> goat_rope
* Kill the Hollow. Quickly. :: mercy -5 ; order 2 ; voice dray 3 ; flag goatEnd home ; flag gentleDead ; next goat 2 -> goat_kill
* “What’s your name?” :: truth 5 -> goat_name
== goat_name
It takes so long that you think it has stopped.
gentle: …Emmet. …had… goats.
* Leave them together. :: mercy 5 ; flag goatEnd left ; flag emmet ; next goat 2 -> goat_sit
* “She has to go home, Emmet.” :: mercy 3 ; order 3 ; flag goatEnd home ; flag emmet ; next goat 2 -> goat_rope
== goat_sit
You stay until the sun moves. Duchess tolerates this.
-> end
== goat_rope
It looks at the rope, and at the goat. Then it puts the rope in your hand and closes your fingers round it, carefully, like someone who has been told that this is how one does it.
-> end
== goat_kill
It does not put up its hands. The goat screams, which you had not known goats could do.
-> end
== goat_end
hob: Well? Don’t dress it up.
? flag.goatEnd=home -> goat_end_h
* Tell him the truth: she’s chosen somebody else. :: truth 5 -> goat_t
* “Wolves. It was quick.” :: truth -5 ; mercy -1 -> goat_l
== goat_t
hob: A Hollow. With my goat. And it’s *gentle* with her?
[if flag.emmet] you: His name’s Emmet. He used to have goats.
[if flag.emmet] hob: …Emmet Rudd? From the mill? We buried Emmet. I *carried* him.
He wipes his nose on his whole arm.
hob: I’ll take them some turnips. She likes the tops. Someone ought to tell him.
@finish goat
-> end
== goat_l
hob: Ah. Well. That’s a goat for you.
He pays you in full, and goes inside, and does not put the light on.
@finish goat
-> end
== goat_end_h
hob: There she is! There’s my horrible girl! Did you have an adventure? Did you bite anyone?
[if flag.gentleDead] Duchess will not come near you. Hob notices, and is too happy to ask.
@finish goat
-> end

== cough_start
maeve: It’s only a cough.
She coughs for some time.
* “What helps?” :: mercy 3 ; bond maeve 3 -> cough_help
* “Then it can wait.” -> end
== cough_help
maeve: Redthread herb, in tea. Tastes like a churchyard. It grows where people were buried in a hurry, so we’re spoiled for it round here.
@start cough
-> end
== cough_end
maeve: Five sprigs. You went and… sit down, you’re dripping on the mat.
* Hand them over, and make the tea yourself. :: mercy 4 ; take herb 5 ; bond maeve 5 -> cough_done
* “Tell me about the bearer your mother knew.” :: truth 4 ; take herb 5 -> cough_story
== cough_story
maeve: He drank his tea with his gloves on. He said if he took them off, he’d want things. Mother thought it was a joke. She was still thinking about it when she died.
ithe: It was not a joke.
-> cough_done
== cough_done
maeve: Here. Three generations of Tarrow women kept order in this village with that ladle. I’ve no daughter, and you’re the nearest I came to one, or whatever you are.
@finish cough
-> end

== widow_start
anselm: You go about after dark. I’ve seen you. I wonder if you’d carry something.
anselm: It’s a letter to my husband. He’s in the churchyard under a nice stone, only he isn’t. There was nobody in the box. I felt it, when they carried it. It was turnips.
anselm: There’s a grave with no name, west along the hedge. I think it’s that one. I think he’ll come if it’s dark.
* Take the letter. :: mercy 3 ; start widow ; next widow 1 -> widow_go
* “What does it say?” :: truth 3 ; start widow ; next widow 1 -> widow_say
* “Leave the dead be.” :: mercy -1 ; ambition -2 -> end
== widow_say
anselm: It says I know. It doesn’t say what. I thought that would be fairer.
-> widow_go
== widow_go
anselm: Wait until night. Rest at a waystone if you can’t bear to stand about.
-> end
== ghost_day
Long grass, a hummock, a jam jar with a dead daisy in it. Nobody comes. It is a perfectly ordinary afternoon.
* Wait here until dark. :: time 0.9 ; flag ghostWait -> end
* Come back later. -> end
== ghost
He comes up out of the hedge as if he had been leaning on the other side of it: a man of about thirty, the colour of breath.
The letter opens itself. He reads it three times. It is two words long.
[if flag.mantle] maelis: Oh, that poor woman. Two words. I couldn’t have done it better in forty pages.
He points at himself, then along the road, away from the village, and mimes a man running. He holds up two fingers: there was somebody with him.
* Nod. You’ll tell her he left with someone else. :: truth 6 ; flag widowEnd truth ; next widow 2 -> ghost_a
* Shake your head. You’ll tell her he died trying to get home. :: truth -6 ; mercy 4 ; flag widowEnd lie ; next widow 2 -> ghost_b
* Hand him a pencil. He can say it himself. :: truth 3 ; mercy 3 ; ambition -2 ; flag widowEnd wrote ; next widow 2 -> ghost_c
== ghost_a
He closes his eyes. It is not forgiveness, but he seems glad to have been put down accurately.
-> end
== ghost_b
He looks at you with such naked hope that it’s hard to stay standing there.
-> end
== ghost_c
It takes him until nearly dawn, because his hand keeps going through it. He gives you back the same sheet, folded smaller.
-> end
== widow_end
anselm: You saw him. You’ve got it all over your face.
? flag.widowEnd=truth -> widow_t
? flag.widowEnd=lie -> widow_l
She reads what he wrote on the back. She reads it again. You never do find out what it said.
anselm: He spelled my name right. He never used to.
@finish widow
-> end
== widow_t
anselm: Who was it? No. It’ll have been Lotte. It was always going to be Lotte.
She laughs until she has to hold the door frame.
anselm: Eleven years I’ve been wearing black for a man who *moved*. Do you know what I’m going to do? I’m going to have a bath.
@finish widow
-> end
== widow_l
anselm: On his way home. He was on his way home.
She looks at you for a long moment, and you understand that she knows, and that she has decided to accept the present.
anselm: Thank you, dear. That’s a lovely letter.
@finish widow
-> end

== well_start
wren: The well past the south pasture cries. Nobody believes me. They say it’s wind. It says *words*, though.
* “What words?” :: truth 3 ; start wellq -> well_words
* “I’ll go and look.” :: mercy 3 ; start wellq -> end
* “It’s wind.” :: truth -2 -> end
== well_words
wren: It says “I’m still down here.”
-> end
== well_end
wren: Was there somebody?
At the bottom there had been a small room cut in the rock, with a door that bolted from the outside, and a great many tally marks. Below that, something that had come up from the dark to answer the crying, and stayed to wear it.
* Tell her all of it. :: truth 6 -> well_t
* “There was. They’re not down there any more. You were right to say.” :: mercy 5 ; truth 1 -> well_m
* “It was wind.” :: truth -5 ; order 2 -> well_w
* Go and ask Reeve Dobbin who built the bolt. :: order 4 ; truth 4 ; flag wellBolt -> well_b
== well_t
wren: …Oh.
wren: I’m glad I kept saying it, then.
@finish wellq
-> end
== well_m
wren: I *knew* it. I’m going to put a flower down. Is that allowed?
@finish wellq
-> end
== well_w
wren: No, it wasn’t.
She is quite right, and she’ll be right about it for the rest of her life.
@finish wellq
-> end
== well_b
dobbin: That was before my time. That was… there was a bad year. People were seeing Hollow everywhere. Somebody’s sister had a fever and they thought…
dobbin: I was fourteen. I held the lantern. I have been the most careful reeve this village ever had.
@finish wellq
-> end

== dobbin_after
@flag dobbin
[if flag.levy=paid] dobbin: Here. I took up a collection. It’s mostly buttons, but there’s some coin at the bottom.
[if flag.levy=paid] @gold 35
[if flag.levy=fought] dobbin: Three soldiers! In my square! I’ve written it down as weather.
[if flag.levy=lied] dobbin: I have now *made* the writ. In case anyone looks. You’ve turned me into a forger, and I have never slept better.
[if flag.levy=offered] dobbin: I was going to give them your name. You should know that. I had it written down already.
[if flag.levy=commanded] dobbin: My lord? Is it “my lord”? I don’t know what we’re doing.
[if flag.levy=gave] dobbin: It was the right decision. I’d have made it myself. I keep telling people that. I’ve told quite a lot of people.
[if flag.levy=walked] dobbin: I don’t blame you. I looked for you, that’s all. I’m only saying I looked.
-> end

== tusk_start
marda: You’ve got some shoulders on you now. Good. See this hand? Three fingers. The Tuskfather’s got the other two, somewhere in the lining.
marda: Nine years I’ve tracked him. I was going to go this winter, and I sat down to lace my boots, and I thought: no. I’d like to see the spring.
* “I’ll finish it for you.” :: mercy 2 ; ambition 2 ; start tuskq -> tusk_go
* “Does he need to die?” :: mercy 3 ; truth 2 -> tusk_ask
* “Not my grudge.” :: ambition -3 -> end
== tusk_ask
marda: He killed my girl. And I’d killed two of his, that week. I’ve been over it. I don’t come out of it well, either way up.
marda: But he’s mad with pain now, and he’s goring the drovers. So yes.
* “Then I’ll go.” :: mercy 2 ; start tuskq -> tusk_go
== tusk_go
marda: Hollow west of here, past the meadow. When he paws twice it’s the long charge. You can’t block it, so don’t be there.
-> end
== tusk_end
marda: You’ve got his blood on you. Was he old?
* “He was old. He was tired.” :: truth 3 ; mercy 2 -> tusk_a
* “He fought like a king.” :: truth -2 ; mercy 2 -> tusk_a
* “He was meat.” :: mercy -4 -> tusk_b
== tusk_a
She nods several times. Then she unstrings her bow, which takes her a while with three fingers, and you know better than to help.
@finish tuskq
-> end
== tusk_b
marda: Aye, well. So are we all. You needn’t be proud of saying it.
@finish tuskq
-> end

== rook_start
osric: You came up the south road? Then you’ll know. No salt. Rook’s Rest is full of men with knives, and my wagons go past Rook’s Rest or they don’t go.
* “I’ll clear it.” :: order 3 ; start rookq -> end
* “What do they want?” :: truth 3 -> rook_want
* “How much is salt worth to you?” :: ambition 3 ; start rookq ; gold 80 -> rook_adv
== rook_want
osric: Same as anybody. Dinner, and to not be asked about last year. That doesn’t make them less stabby.
* “I’ll clear it.” :: order 3 ; start rookq -> end
* “Another time.” -> end
== rook_adv
osric: That’s an *advance*. That means you go and do it afterwards. I’ve had trouble with the word before.
-> end
== rook_end
osric: Wagons rolled this morning. Do you know what people do when the salt comes in? They *cook*. The whole street smells of bacon. You did that.
@finish rookq
-> end

== copse_start
halloran: Since you’re here and armed. There are men in Gallows Copse, on the fen road. Deserters. Fourth Hammers, by the badges. They’ve robbed eleven people and hurt three.
[if in.brannoc] brannoc: Fourth. That’s… that was my lot. I’d wondered where the rest of them went.
halloran: I could send guards, and I’d lose four. I’m asking you.
* “I’ll deal with them.” :: order 4 ; start copse -> end
* “They ran from Tolley. You know what that was?” :: truth 4 ; mercy 2 ; start copse -> copse_tolley
* “Not today.” -> end
== copse_tolley
halloran: I know precisely what it was. And there is a carter with one eye who has never been to Tolley in his life. Both things are true. That is what the job is.
-> end
== copse_end
halloran: It’s done, I hear. How many?
* “All of them.” :: truth 3 -> copse_all
* “They won’t trouble you again. Leave it there.” :: truth -2 ; mercy 2 -> copse_leave
* “I buried them with their badges on.” :: mercy 4 ; order 2 ; bond brannoc 10 -> copse_bury
== copse_all
halloran: Right. I’ll tell the carter. I don’t expect it’ll give him his eye back.
@finish copse
-> end
== copse_leave
halloran: …Very well. I’ve learned not to pull on threads near you.
@finish copse
-> end
== copse_bury
[if in.brannoc] brannoc: Thank you. Joss would’ve hated the fuss. He’d have loved it.
halloran: That’s more than Thorne would have done. Take the money.
@finish copse
-> end

== pit_start
teague: Look at the *shoulders*. Love, have you ever hit someone for money?
teague: Three rounds behind the east wall. First lot’s drunk, second lot’s good, third lot’s my nephew. No killing. That’s not a rule, it’s a request.
* “Put me down for it.” :: ambition 3 ; start pit -> pit_go
* “Who bets against me?” :: truth 1 ; ambition 2 -> pit_who
* “Maybe later.” -> end
== pit_who
teague: Everybody who’s met my nephew.
* “Put me down for it.” :: ambition 3 ; start pit -> pit_go
* “Maybe later.” -> end
== pit_go
teague: Walk over to the east side when you’re ready. I recommend level twenty or so and a light lunch.
-> end
== pit_one
teague: Ladies, gentlemen and sailors! On my left, three men who should have stopped at two! On my right… what do we call you?
* “{name}.” :: truth 1 -> pit_go1
* “Nobody.” :: ambition -3 -> pit_go1
* “Your next king.” :: ambition 5 -> pit_go1
== pit_go1
teague: Lovely! Mind the furniture!
@next pit 1
@wave pit1 bandit,bandit,bandit 98 398 20
-> end
== pit_two
teague: Up you get, boys, there’s soup. Second round! These ones have *trained*!
@wave pit2 concord,lancer,bandit_archer 98 398 22
-> end
== pit_three
teague: And now, the light of my life, the horror of my kitchen, my nephew BARNABY!
@wave pit3 concord_champion 98 398 25
-> end
== pit_end
The champion sits down hard, looks at his hands, and says, in a small voice, “Can I stop now, Auntie?”
* Help him up. :: mercy 4 -> end
* Raise your fist to the crowd. :: ambition 4 -> end
* Bow to him. :: order 3 ; mercy 1 -> end
== pit_pay
teague: He’s been wanting to be a baker for *years*. He was too polite to say. Here’s your winnings, and something an old boyfriend of mine used to do with his guard down.
@finish pit
-> end

== bounty
clerk: Bounties. Paid by the head, though please don’t bring me the heads.
@bounty
-> end

== _rumour
npc: You hear things. Mostly I hear prices.
-> end

== hag_start
dunla: We pay the Hagstones. Eels, mostly. A bit of silver. It keeps the mud where it is.
dunla: This spring they left us a list. It had one name on it. She’s eight.
* “They’re not having her.” :: mercy 5 ; order -2 ; start hag -> hag_go
* “What happens if you don’t pay?” :: truth 4 ; start hag -> hag_what
* “One child, against a village?” :: mercy -4 ; ambition 2 ; start hag -> hag_one
== hag_what
dunla: Stiltmarsh used to have forty houses. The mud’s only so deep because of what’s under it.
-> hag_go
== hag_one
dunla: Say that again when you’ve met her. She’ll want to show you her frog.
-> hag_go
== hag_go
dunla: The bog folk guard the ring. Go through them. Then ask the altar what it thinks it’s owed.
-> end
== hag_altar
Nine stones, leaning in. The mud between them has a face in it, if you’re unwise enough to look for one.
“RENT,” it says, not in words, but in the feeling of a chair being pulled out from under you.
ithe: It is reading from an agreement. There is an agreement. Ask to see it.
kharuun: Or make a better offer. Or a worse one.
* Ask to see the contract. :: truth 6 ; flag hagEnd contract ; next hag 2 -> hag_c
* “You’ll take what I give you, or I will drain this fen.” :: ambition 7 ; order 3 ; flag hagEnd threat ; next hag 2 -> hag_t
* Offer it something of yours: a memory. :: mercy 6 ; ambition -4 ; flag hagEnd memory ; next hag 2 -> hag_m
* Forge the dead reeve’s signature on a receipt. :: truth -7 ; voice maelis 4 ; flag hagEnd forged ; next hag 2 -> hag_f
* Break the altar. :: order -4 ; mercy -2 ; voice dray 4 ; flag hagEnd broken ; next hag 2 -> hag_b
== hag_c
It is written on eel skin. It says “a child of the village, when asked, *or its equal in patience*.” Nobody had read the second half in two hundred years.
You send for a tortoise. The mud considers it at length, and is satisfied.
-> end
== hag_t
The face regards you. Something down there does a sum about canals. It sinks, very slowly, with its eyes on you the whole time.
-> end
== hag_m
You give it your first snow. You know that you had one. The place where it was is quite smooth.
-> end
== hag_f
maelis: Loop on the G. He always looped the G. There. I’m so happy I could weep.
-> end
== hag_b
It cracks straight through. All over the fen, things that had been holding still stop holding still.
-> end
== hag_end
dunla: The mud’s gone down a hand’s width. What did you *do*?
[if flag.hagEnd=contract] you: I read it.
[if flag.hagEnd=contract] dunla: …You *read* it. Two hundred years. I’m going to go and shout at some graves.
[if flag.hagEnd=threat] dunla: It’s afraid. I didn’t know it could be. I’m not sure I like living over something that’s afraid of you.
[if flag.hagEnd=memory] dunla: You gave it something. I can see the gap. Come here, you great fool. Sit down.
[if flag.hagEnd=forged] dunla: A receipt. From my grandfather. Who couldn’t write. Well, I’m not going to tell it.
[if flag.hagEnd=broken] dunla: We lost two houses last night. But she’s got her frog. I’d have picked the same. I want you to know that it was a pick, though.
@finish hag
-> end

== cooling_start
sabela: Put your hand on that. Go on. That’s a kiln. That’s a *cold* kiln. Four hundred years it’s been lit, and the spirit in it went out on Thursday like a candle.
sabela: They’re not beasts, the kiln spirits. My grandmother is in one of them, on her mother’s side. I need two live cores to coax it back.
* “I’ll bring them.” :: mercy 3 ; start cooling -> end
* “What if it wanted to go out?” :: truth 4 ; mercy 2 ; start cooling -> cooling_want
* “What does Kilnrest pay?” :: ambition 2 ; start cooling -> end
== cooling_want
sabela: Then I’d like it to say so. To my face. I’m its *family*.
-> end
== cooling_end
sabela: Two. Still beating. Stand back, this next bit has eyebrows in it.
The kiln takes a breath. In the heart of the fire, something like an old woman turns over and pulls the blankets up.
sabela: …She says ten more minutes. She says she was only *resting her eyes*. Four hundred years! I nearly closed the bakery!
* “Tell her good morning.” :: mercy 3 ; order 1 -> cooling_fin
* “Ask her what she knows about the Mantle.” :: truth 4 -> cooling_ask
== cooling_ask
sabela: She says it was knitted. She says the first one who wore it was cold, that’s all. It was only ever supposed to be a cloak.
ithe: I am writing that down in a very large hand.
@flag clueCloak
-> cooling_fin
== cooling_fin
@finish cooling
-> end

== granary_start
odile: Don’t look at me. Look at the wall. I’m counting it, and you’re admiring it.
odile: Eleven years of grain tithe. Subtract the bread. Subtract the rats, I was generous with the rats. There are nine winters of wheat that are not anywhere.
odile: There’s a hill in the eastern Vale with a door in it. I’m a clerk. I can only be *suspicious*.
* “I’ll look behind the door.” :: truth 5 ; start granaryq -> end
* “Why tell me?” :: truth 2 ; start granaryq -> granary_why
* “I could report you for this.” :: order 4 ; mercy -4 -> granary_rep
== granary_why
odile: Because you’re already on every list there is. It seemed efficient.
-> end
== granary_rep
odile: You could. I’ve had my bag packed since March. …You’re not going to, are you? You’d have done it quieter.
-> end
== granary_end
odile: Well? You’ve got flour on your collar.
Nine winters of wheat, sealed, and guarded by men who had been forgotten there. And chalked on the inside of the door, in a neat hand: “For after.”
* “It’s real. Tell everyone.” :: truth 7 ; order -5 ; flag grain told -> granary_told
* “Thorne’s saving it. For after something.” :: truth 5 ; order 1 ; flag grain after -> granary_after
* “It’s empty.” (You’d rather hold this one yourself.) :: truth -7 ; ambition 6 ; flag grain held -> granary_held
* “Open it quietly. A sack here, a sack there. Lose it in your sums.” :: mercy 6 ; truth -3 ; flag grain leaked -> granary_leak
== granary_told
odile: I have forty copies made already. I’m going to go and stand somewhere high up. Goodness. My *heart*.
@finish granaryq
-> end
== granary_after
odile: After *what*? You don’t starve three provinces for a rainy day. You do it if you know which day it is going to rain.
@finish granaryq
-> end
== granary_held
odile: Empty. I see. I must have made an error.
She does not make errors, and she writes something down as you leave.
@gold 9000
@finish granaryq
-> end
== granary_leak
odile: Forty years I’ve been accurate. You want me to be *wrong*. On purpose. In people’s favour.
She has gone quite pink.
odile: Yes. Yes, I believe I could do that.
@finish granaryq
-> end

== tide_start
ysolt: Two hundred years ago the sea stood up, and we asked it to stop, and it did. My people were in it. We could not get them out without letting it fall.
ysolt: We go down to the ice on their birthdays. This year, one of them knocked back.
* “I’ll go down.” :: mercy 4 ; start tide -> end
* “Do you want them alive? Or do you want it to stop?” :: truth 6 ; start tide -> tide_want
* “Something else could be knocking.” :: truth 2 ; order 1 ; start tide -> end
== tide_want
ysolt: That is the first honest question anyone has put to me in some years. I do not know. Please find out which I should want.
-> end
== tide_end
ysolt: You have ice in your hair. Who was it?
In the deepest chamber there was a girl of about twelve behind a foot of clear ice, awake, patient, knocking with one knuckle. She had been doing it for two hundred years. She had only just got the angle right.
* “Your sister. She’s awake. She’s been awake the whole time.” :: truth 7 -> tide_t
* “Nobody. The ice was settling.” :: truth -6 ; mercy 2 -> tide_l
* “She asked if it was all right to stop holding the wave.” :: mercy 5 ; truth 3 -> tide_m
== tide_t
Ysolt does not make any sound. She folds up, quite slowly, like someone sitting down in church.
ysolt: The whole time. Then I will go and sit with her. Every day. And I will find a way that is neither of the two I was given.
@flag tideEnd truth
@finish tide
-> end
== tide_l
ysolt: Settling. Yes. It does that.
That night you hear, very faintly, somebody in Veilhold knocking back.
@flag tideEnd lie
@finish tide
-> end
== tide_m
ysolt: …And what did you tell her?
you: That it wasn’t mine to say.
ysolt: No. It is mine. It has been mine since I was nine years old. Thank you for carrying the question up the stairs.
@flag tideEnd asked
@finish tide
-> end

== bell_start
tam: Two hundred and eleven bells in the Hall. Each one struck once by lightning, and once by a monk who had something to say. Two hundred and ten, I should say.
tam: The last one has never been struck. When we get near it, we find that we have nothing to say. My knees are gone. Go and see why.
* “I’ll go.” :: truth 3 ; start bell -> end
* “Maybe it’s waiting for someone who doesn’t want anything.” :: ambition -4 ; truth 2 ; start bell -> bell_maybe
* “What’s it worth, struck?” :: ambition 4 ; start bell -> bell_worth
== bell_maybe
tam: Ha! Then *you’d* better take that cloak off first.
-> end
== bell_worth
tam: Everything, or nothing. We have had some very long meetings about it.
-> end
== bell_end
tam: You heard it?
You had stood in front of it for some time. All six voices had stopped. It was the first silence you have had since the Hollow, and there was a small, tidy place in it, exactly your size.
* “I struck it.” :: ambition 5 ; flag bellEnd struck -> bell_s
* “I left it.” :: ambition -5 ; flag bellEnd left -> bell_l
* “There was a seventh voice in there.” :: truth 7 ; flag clueFirst -> bell_v
== bell_s
tam: And what did you say?
you: My name.
tam: Ah. Well. It will be a long time before it has finished with *that*.
@finish bell
-> end
== bell_l
tam: Good. I went in there once with a speech. I was a fool with excellent knees.
@finish bell
-> end
== bell_v
The old monk becomes very still.
tam: There were always seven. We stopped teaching it. A cloak that has a first owner has somebody it might be *returned* to, you see, and nobody liked that at all.
first: …hello, tam.
Brother Tam, who cannot possibly have heard that, begins to cry, and smile.
@finish bell
-> end

== camp_brannoc
? bond.brannoc<-20 -> bran_cold
brannoc: Aye?
* “How are you holding up?” -> bran_t1
* [if bond.brannoc>=15&!flag.branTolley] “Tell me about Tolley.” :: flag branTolley -> bran_t2
* [if bond.brannoc>=30&!flag.branDoor] “What will you do, after?” :: flag branDoor -> bran_t3
* [if bond.brannoc>=40&flag.branDoor&!romance] “I don’t want you to go anywhere, after.” -> bran_love
* [if flag.love_brannoc] Lean against him for a while. :: bond brannoc 1 -> bran_lean
* “Wait at the next waystone for me.” :: bench brannoc -> bran_wait
* “Nothing. Carry on.” -> end
== bran_cold
brannoc: I’ll fight beside you. I said I would. I’d as soon not chat.
* “I know.” -> end
* “Say it, then. Whatever it is.” :: truth 3 ; bond brannoc 6 -> bran_cold2
== bran_cold2
brannoc: I nailed four doors because a man I trusted told me to. I’m listening very hard to you. That’s all. That’s what it is.
-> end
== bran_t1
[if flag.levy=paid|flag.levy=offered] brannoc: Better than I was. I heard what you did about that levy. I’ve been trying to deserve the company.
[if flag.ward=freed] brannoc: I keep thinking of them coming up the ward steps, holding hands. I’d like to have that instead of the other thing I think about.
[if flag.ward=burned] brannoc: I’ve smelled that before. I’ll be all right. Give me a day or two without a fire.
[if flag.aldricDone] brannoc: Thirty years at your post. I keep turning it over. I lasted four doors, and I think I might’ve been the sane one.
brannoc: Knees hurt. Hammer’s heavy. I slept. So, well, aye. Well.
-> end
== bran_t2
brannoc: There was a woman at the fourth door. She didn’t shout. She held it shut from the *inside* while I nailed it, so it’d go in straight. I think she thought we were keeping something out.
* Say nothing. Stay. :: mercy 3 ; bond brannoc 10 -> bran_t2b
* “You stopped. Most didn’t.” :: mercy 2 ; bond brannoc 6 -> bran_t2b
* “You should go back there.” :: truth 3 ; order 2 ; bond brannoc 7 ; flag branReturn -> bran_t2c
== bran_t2b
brannoc: I’ve not told that before. It’s exactly as bad out loud. That’s good to know.
-> end
== bran_t2c
brannoc: …Aye. I should. There’ll be somebody. There’s always somebody left. I’d want you there, if you’d come.
-> end
== bran_t3
brannoc: I’d like to make doors. Don’t laugh. Good ones. Ones that open.
* “I’ll buy the first.” :: mercy 3 ; bond brannoc 10 -> end
* “You’re a soldier, Brannoc.” :: order 3 ; bond brannoc -6 -> end
* “Make me one with a very large lock.” :: truth -1 ; bond brannoc 5 -> end
== bran_love
He goes a remarkable colour, all the way down his neck.
brannoc: I’m not quick at this. I’d want to do it properly. I’d want to… is it all right if I just stand here a minute?
* Take his hand. :: romance brannoc ; bond brannoc 10 -> bran_love2
* “Take all the minutes you like.” :: romance brannoc ; bond brannoc 10 -> bran_love2
* “I only meant as a friend.” -> bran_friend
== bran_love2
His hand is about the size of a loaf, and he holds yours as if it were the thing that might break.
oressa: Everyone look at the hills. All of you. Dray. *Hills.*
-> end
== bran_friend
brannoc: Oh! Oh, good. No, that’s… good. I’d have been terrible at it. I’m a very good friend.
-> end
== bran_lean
It’s like leaning on a warm barn. After a time you realise that he’s humming.
-> end
== bran_wait
brannoc: Right you are. I’ll find something to mend.
-> end

== camp_sera
? bond.sera<-20 -> sera_cold
sera: What? I wasn’t doing anything.
* “How are you?” -> sera_t1
* [if bond.sera>=20&!flag.seraWhy] “Why purses?” :: flag seraWhy -> sera_t2
* [if flag.teoKnown&bond.sera>=15&!flag.seraTeo] “Tell me about Teo.” :: flag seraTeo -> sera_t3
* [if bond.sera>=40&!romance] “You look at me when you think I’m not looking.” -> sera_love
* [if flag.love_sera] Steal her hat. :: bond sera 1 -> sera_hat
* “Wait at the next waystone for me.” :: bench sera -> sera_wait2
* “Nothing.” -> end
== sera_cold
sera: I’m here for the money. You don’t pay me. Draw your own conclusions about how close I am to the door.
* “I’d be sorry if you went.” :: truth 3 ; bond sera 6 -> end
* “Then go.” :: mercy -3 ; leave sera -> end
== sera_t1
[if flag.ward=kept] sera: Don’t. I’m being professional. This is my professional face.
[if flag.ward=freed] sera: I keep seeing people I thought I’d have to stop looking for. It’s horrible. It’s wonderful. I stole a pie about it.
[if flag.aldricDone] sera: Thirty *years*. I can’t wait in a queue.
sera: I’m fine! I’m always fine. That’s not even one of the lies.
-> end
== sera_t2
sera: Because you find out who people are. What’s in it, how fast they notice, what they say. You noticed in four seconds, and you looked *impressed*. I nearly gave it back on the spot.
* “Four? I noticed in two.” :: truth -2 ; bond sera 9 -> end
* “I didn’t notice. Someone told me.” :: truth 4 ; bond sera 7 -> end
* “You should stop.” :: order 4 ; bond sera -5 -> end
== sera_t3
sera: He was funny. He was so much funnier than me. He could do the bishop’s walk.
sera: He went grey at the edges in spring. He said it was like being hungry in a room full of food. And I said the doctor would sort it. I said that. I walked him there.
* “You were trying to save him.” :: mercy 4 ; bond sera 10 -> sera_t3b
* “Do the walk.” :: mercy 2 ; ambition -1 ; bond sera 14 -> sera_t3c
* “It should have been me asking the questions that night.” :: truth 3 ; bond sera 6 -> sera_t3b
== sera_t3b
sera: Yeah. Well. I’m going to go and check that tree for ambushes.
-> end
== sera_t3c
She stares at you. Then she gets up, tucks her chin in, and does a very small, very grand, waddling walk across the grass, and gets all the way to the end of it before her face goes.
-> end
== sera_love
sera: I look at *everyone*. It’s occupational.
sera: …Fine. I look at you the most. You’re very annoying to look at. It’s like you’re about to do something.
* Kiss her. :: romance sera ; bond sera 10 -> sera_love2
* “What do you think I’m about to do?” :: romance sera ; bond sera 10 -> sera_love3
* “I should watch my purse.” -> sera_friend
== sera_love2
She’s laughing before you’ve quite finished, not at you, but out of surprise, like someone who has found money in an old coat.
sera: I want it noted that *you* started it. In case it’s ever a crime.
-> end
== sera_love3
sera: That.
And she does it first.
maelis: Oh, *well* played. Both of you.
-> end
== sera_friend
sera: You really should. I’ve had it since breakfast.
-> end
== sera_hat
sera: That’s MY move. Come back here. Come BACK here.
-> end
== sera_wait2
sera: You’re leaving me *unattended*? Bold.
-> end

== camp_isolde
? bond.isolde<-20 -> iso_cold
isolde: You’re hovering. Out with it.
* “How’s the dark today?” -> iso_t1
* [if bond.isolde>=20&!flag.isoEleven] “What was it like? The eleven days?” :: flag isoEleven -> iso_t2
* [if bond.isolde>=30&!flag.isoList] “Can I see your list?” :: flag isoList -> iso_t3
* [if bond.isolde>=40&!romance] “I’m glad you came back.” -> iso_love
* [if flag.love_isolde] Bring her tea. Don’t say anything. :: bond isolde 1 -> iso_tea
* “Wait at the next waystone for me.” :: bench isolde -> iso_wait
* “Nothing.” -> end
== iso_cold
isolde: I am taking notes. You’d be surprised how little you feature as the hero.
* “Read me some.” :: truth 5 ; bond isolde 8 -> iso_cold2
* “Good.” :: truth 2 ; bond isolde 3 -> end
== iso_cold2
isolde: “Tuesday. Did not look back at the village. Did not look back is underlined.” …There’s more. I’ll wait until you’ve earned the worse ones.
-> end
== iso_t1
[if flag.ward=drew] isolde: Mine is quiet. Yours is louder since the ward. Tell me something about turnips. …No? No. I thought not. I’m going to keep asking.
[if flag.ward=kept] isolde: It’s asking after the man who held the lamp. I’ve told it to mind its manners.
[if flag.aldricDone] isolde: I could hear him, you know, for weeks. Aldric. He was counting. I miss it, which is ridiculous.
isolde: Polite. Curious about owls. How are your six?
-> end
== iso_t2
isolde: Imagine wanting something so much that you stop. There’s only the want, walking about in your shoes. And you’re not even sad, because there’s nobody home to be.
isolde: Then I smelled soup, and I thought, “That needs salt.” And there I was. An opinion. I came back on an opinion.
* “It’s a good reason.” :: mercy 2 ; truth 2 ; bond isolde 10 -> end
* “Is that going to happen to me?” :: truth 5 ; bond isolde 9 -> iso_t2b
== iso_t2b
isolde: Very possibly. So have opinions. Be difficult about food. I mean it.
-> end
== iso_t3
It’s a baker’s receipt book. Forty-three names, and beside each, one thing. *Corin: hated thunder. Ysmay: could whistle two notes at once.*
[if flag.teoKnown] *Teo: did the bishop’s walk.*
isolde: He had the doses and the dates. I thought somebody ought to have the rest.
* Add a name. :: truth 4 ; mercy 3 ; bond isolde 12 -> iso_t3b
* “This is worth more than his ledger.” :: mercy 3 ; bond isolde 10 -> end
== iso_t3b
She reads what you wrote, and doesn’t ask, and blots it for you.
-> end
== iso_love
isolde: People say that to me. They mean they’re glad I’m not still dead in their cellar.
* “I mean that I’m glad you’re here. Being difficult about soup.” :: romance isolde ; bond isolde 10 -> iso_love2
* “I meant it plainly.” :: truth 2 ; bond isolde 4 -> iso_friend
== iso_love2
isolde: I should tell you I’m cold all the time, and I talk in my sleep, and it isn’t always me who’s talking.
isolde: …You haven’t moved. Most people move. Come here, then, you’re warm, and I have wanted something to do with my hands for a year.
-> end
== iso_friend
isolde: Plainly. Good. I like things plain. I’ll put it in the book.
-> end
== iso_tea
She drinks it. She says it needs honey. She looks, briefly, entirely alive.
-> end
== iso_wait
isolde: I’ll sit with the stone. It hums. We have a lot in common.
-> end

== camp_corvane
? bond.corvane<-20 -> cor_cold
corvane: Report. …Sorry. Habit. Hello.
* “At ease, Captain.” -> cor_t1
* [if bond.corvane>=25&!flag.corList] “How many of the hundred and twelve do you remember?” :: flag corList -> cor_t2
* [if bond.corvane>=25&!flag.corThorne] “What’s Thorne like?” :: flag corThorne -> cor_t3
* [if bond.corvane>=40&!romance] “You could call me by my name.” -> cor_love
* [if flag.love_corvane] Undo the top buckle she always does too tight. :: bond corvane 1 -> cor_buckle
* “Hold at the next waystone.” :: bench corvane -> cor_wait
* “Dismissed.” -> end
== cor_cold
corvane: I have served under people I despised. It is a skill. You will not notice any difference in my work.
* “I’d like to.” :: truth 3 ; bond corvane 6 -> end
* “Good.” -> end
== cor_t1
corvane: I’m not a captain. I gave Harl the chain. I keep reaching up to check it’s straight.
-> end
== cor_t2
corvane: All of them. In order. That is not virtue. I tried to forget, and I have a very well trained memory.
corvane: Hollowmere was one hundred and ten. You’d have been in the report as “one other.”
* “Then we’ll go to every one.” :: mercy 5 ; order 2 ; bond corvane 14 ; flag corVisit -> end
* “They won’t forgive you.” :: truth 5 ; bond corvane 9 -> cor_t2b
* “It was war.” :: truth -3 ; order 2 ; bond corvane -4 -> end
== cor_t2b
corvane: No. I’d rather hoped someone would say so. Everyone else has been so *kind*.
-> end
== cor_t3
corvane: Gentle. That’s what nobody says. He’ll ask after your mother. He remembers every soldier’s name. He will explain to you, very patiently, why it has to be your village.
corvane: He keeps an empty chair at his table. Nobody’s ever been fool enough to ask.
@flag thorneChair
-> end
== cor_love
corvane: I could not possibly. That would be fraternisation.
corvane: …I have looked it up. You don’t hold a rank. There is, technically, no regulation.
* “You looked it up?” :: romance corvane ; bond corvane 10 -> cor_love2
* “Then I outrank nobody. Come here.” :: romance corvane ; bond corvane 10 -> cor_love2
* “Let’s keep it professional.” -> cor_prof
== cor_love2
corvane: In three separate volumes, {name}.
She says it as though it were something she had been issued, and had not been sure she was allowed to keep.
-> end
== cor_prof
corvane: Yes. Quite. That is what I was saying.
-> end
== cor_buckle
corvane: That’s regulation.
She does not do it back up.
-> end
== cor_wait
corvane: Holding. I shall alphabetise something.
-> end

== leave_brannoc
brannoc: I’ve packed. I’ve only got the one bag, so.
brannoc: I keep listening for the voice that tells me when to put the hammer down. It’s been saying it for a while now. It’s been saying it about you.
* “I’m sorry, Brannoc.” :: truth 2 -> leave_b2
* “Coward.” :: mercy -4 -> leave_b2
* “Stay. I’ll do better.” :: mercy 3 ; bond brannoc 25 -> leave_b3
== leave_b2
brannoc: Aye. Mind yourself.
@leave brannoc
@flag brannoc gone
-> end
== leave_b3
He puts the bag down. He doesn’t unpack it.
-> end
== leave_sera
sera: So this is me not stealing anything on my way out, which I’d like you to notice, because it’s killing me.
* “Go, then.” -> leave_s2
* “What did I do?” :: truth 3 ; bond sera 22 -> leave_s3
== leave_s2
@leave sera
@flag sera gone
Three days later you find that she did take one thing: the spoon you eat with.
-> end
== leave_s3
sera: You stopped asking people. You just *tell* them now. …But you asked just now. Ugh. All right. One more week.
-> end
== leave_isolde
isolde: I’ve stopped writing you down. I noticed this morning. There wasn’t anything I hadn’t already put.
* “Then write that.” :: truth 4 ; bond isolde 22 -> leave_i2
* “Goodbye, Isolde.” -> leave_i3
== leave_i2
isolde: …Hm. That’s new. Damn. Fine.
-> end
== leave_i3
@leave isolde
@flag isolde gone
The dark goes with her. You had not known it was keeping the wind off.
-> end
== leave_corvane
corvane: I am resigning. I have written it out, in case you want something to file.
* “Accepted.” -> leave_c2
* “Refused. Tell me what’s wrong.” :: order 3 ; bond corvane 22 -> leave_c3
== leave_c2
@leave corvane
@flag corvane gone
Her handwriting is beautiful.
-> end
== leave_c3
She does. It takes two hours, with headings. It’s all fair.
-> end

== choir_oressa
oressa: You’re allowed to be tired, you know. I never was. Look where it got me: a coat.
* “Did they thank you? The city?” :: truth 3 ; voice oressa 2 -> cho_o1
* “What did you want, at the start?” -> cho_o2
* “Quiet, please.” :: voice oressa -8 -> cho_quiet
* That’s all. -> end
== cho_o1
oressa: They built a very nice statue. It’s of somebody taller.
-> end
== cho_o2
oressa: A bakery. I’d paid the deposit. Then there was the gate, and it seemed rude to mention it.
-> end
== choir_kharuun
kharuun: You have questions. Good. A ruler who does not is a statue with an army.
* “What happened to the twelfth kingdom?” :: truth 4 -> cho_k1
* “How do I make them listen?” :: ambition 3 ; voice kharuun 2 -> cho_k2
* “Quiet, please.” :: voice kharuun -8 -> cho_quiet
* That’s all. -> end
== cho_k1
kharuun: …It was very small. It was where I was from. Ask me something else.
-> end
== cho_k2
kharuun: Feed them first. Then be right. Then, and only then, be loud. Everyone does it in the other order.
-> end
== choir_sill
sill: Are we going somewhere? Say we’re going somewhere.
* “Do you ever regret walking away?” :: truth 3 -> cho_s1
* “Best sunset?” :: ambition -2 ; voice sill 2 -> cho_s2
* “Quiet, please.” :: voice sill -8 -> cho_quiet
* That’s all. -> end
== cho_s1
sill: They lost, you know. The side I left. I found out in a bar eleven years later. I finished my drink. I’ve been finishing that drink ever since.
-> end
== cho_s2
sill: Stormspine, in October, from the wrong side of a cliff. You could hear it.
-> end
== choir_maelis
maelis: There you are. You look *wonderful*. That’s a lie. Do you see how nice it was?
* “What was in the letter?” :: truth 2 ; voice maelis 1 -> cho_m1
* “Teach me something.” :: truth -3 ; voice maelis 3 -> cho_m2
* “Quiet, please.” :: voice maelis -8 -> cho_quiet
* That’s all. -> end
== cho_m1
maelis: “Your son is alive. Withdraw.” He withdrew. Nine thousand people lived. He went home and laid a place at the table.
maelis: Every night, I’m told. For years.
-> end
== cho_m2
maelis: Never lie about the thing. Lie about how you *feel* about the thing. Nobody checks.
-> end
== choir_dray
dray: Yeah?
* “Did you ever stop?” :: mercy 2 -> cho_d1
* “How do you kill something bigger than you?” :: mercy -1 ; voice dray 3 -> cho_d2
* “Quiet, please.” :: voice dray -8 -> cho_quiet
* That’s all. -> end
== cho_d1
dray: Once. Kid had a dog. I went round the other way. Nobody ever writes that one down.
ithe: I did.
dray: …Did you?
-> end
== cho_d2
dray: Get in close, where it’s embarrassed. Big things hate that. Lock on, wait for the white flash, knock it aside, and then you’ve got all day.
-> end
== choir_ithe
ithe: I am listening. I am always listening. It was considered a fault.
* “What was on page two hundred and six?” :: truth 5 ; voice ithe 3 -> cho_i1
* “Who was the last bearer?” :: truth 3 -> cho_i2
* “Quiet, please.” :: voice ithe -8 -> cho_quiet
* That’s all. -> end
== cho_i1
ithe: The name of the first bearer. Every copy was burned before I was. I remember writing it, and I can’t remember it. That is a very specific sort of hole, and somebody *cut* it.
@flag clueName
-> end
== cho_i2
ithe: He is not in here with us. Have you noticed? Six voices, and he wore it for longer than anyone. When a bearer dies in it, they stay. So he did not.
@flag clueLast
-> end
== cho_quiet
It goes quiet, on that side. You had not realised how much of the noise in your head was company.
-> end
`;
