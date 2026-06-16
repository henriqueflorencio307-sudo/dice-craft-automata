from pypdf import PdfReader, PdfWriter
from pypdf.generic import TextStringObject, NameObject

reader = PdfReader("D&D 5ed - Ficha Editável.pdf")
writer = PdfWriter()

writer.clone_document_from_reader(reader)

fields = reader.get_fields()

for field_ref in writer._root_object["/AcroForm"]["/Fields"]:
    field = field_ref.get_object()

    if field.get("/FT") == "/Tx":
        nome = field.get("/T")

        if nome:
            field[NameObject("/V")] = TextStringObject(nome)

writer.set_need_appearances_writer()

with open("ficha_preenchida.pdf", "wb") as f:
    writer.write(f)

print("PDF gerado.")