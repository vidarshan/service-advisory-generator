import { useEditor } from "@tiptap/react";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { Color } from "@tiptap/extension-color";
import TextStyle from "@tiptap/extension-text-style";
import { RichTextEditor, Link } from "@mantine/tiptap";
import { Text } from "@mantine/core";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect } from "react";

const RichText = ({
  form,
  fieldName,
  editable = true,
  key,
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Underline,
      Color,
      Highlight,
      Link,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({
        placeholder: "Click here to start writing...",
      }),
    ],
    editable,
    content: form.getValues()[fieldName],
    onUpdate: ({ editor }) => {
      form.setFieldValue(fieldName, editor.getHTML());
      if (form.values.copyToExternalDescription) {
        form.setFieldValue("externalDescription", editor.getHTML());
      }
    },
  });

  useEffect(() => {
    if (!editable && editor) {
      editor.setEditable(false);
    } else if (editable && editor) {
      editor.setEditable(true);
    }
  }, [editor, editable]);

  return (
    <>
      <RichTextEditor
        mih={300}
        key={key}
        styles={{
          content: {
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          },
        }}
        editor={editor}
      >
        <RichTextEditor.Toolbar sticky stickyOffset="var(--docs-header-height)">
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Underline />
            <RichTextEditor.Highlight />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AlignLeft />
            <RichTextEditor.AlignCenter />
            <RichTextEditor.AlignRight />
            <RichTextEditor.AlignJustify />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.BulletList />
            <RichTextEditor.OrderedList />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Link />
            <RichTextEditor.Unlink />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Color color="#F03E3E" />
            <RichTextEditor.Color color="#7048E8" />
            <RichTextEditor.Color color="#1098AD" />
            <RichTextEditor.Color color="#37B24D" />
            <RichTextEditor.Color color="#F59F00" />
            <RichTextEditor.UnsetColor />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Undo />
            <RichTextEditor.Redo />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>
        <RichTextEditor.Content className="container-richtextx" />
      </RichTextEditor>
      {form.errors[fieldName] && (
        <Text c="red" size="sm">
          {form.errors[fieldName]}
        </Text>
      )}
    </>
  );
};

export default RichText;
