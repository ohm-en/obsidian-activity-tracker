---
Created: <%tp.date.now("YYYY-MM-DD HH:mm")%> <%tp.date.now("X")%>
workflow_path: "%"
time_start_placeholder_tag: BEG
time_stop_placeholder_tag: END
activity_template: "- #{{emoji}} {{time_range}} {{workflow_metadata}} ^id-{{id}}\\n\t- :PROPERTIES: %% fold %%\\n\t\t- :BEGAN: {{begin_time }}\\n\t\t- :ENDED: {{end_time}}\\n\t- :END:{{notes}}"
---

# Timeline


- #👍 ==15:43==-==15:43== (⏳ [[Programming]])  ^id-1
	- :PROPERTIES: %% fold %%
		- :BEGAN: 1797284594
		- :ENDED: 1797284598
	- ==15:43== <%tp.file.cursor(0)%>
- ##Ie ==00:00==-==00:00== (⏳ [[Programming]])  ^id-2
	- :PROPERTIES: %% fold %%
		- :BEGAN: 1797284612
		- :ENDED: #END
	- ==15:43== <%tp.file.cursor(0)%>